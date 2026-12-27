<?php

use App\Models\Story;
use App\Models\User;
use Database\Factories\StoryFactory;
use Database\Factories\ThemeFactory;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->withoutVite();
});

function createStoryUpdatedYesterday(User $owner, string $title = '星降る街の記録'): Story
{
    return StoryFactory::new()->create([
        'user_id' => $owner->id,
        'title' => $title,
        'updated_at' => Carbon::now()->subDay(),
    ]);
}

/**
 * @return list<array<string, mixed>>
 */
function themeRows(): array
{
    return DB::table('themes')
        ->orderBy('id')
        ->get(['id', 'story_id', 'summary', 'description'])
        ->map(fn (stdClass $row): array => (array) $row)
        ->all();
}

function storyUpdatedAt(Story $story): string
{
    return DB::table('stories')->where('id', $story->id)->value('updated_at');
}

test('未ログインで保存するとログイン画面へリダイレクトされ、何も保存されない', function () {
    $story = createStoryUpdatedYesterday(User::factory()->create());
    $updatedAt = storyUpdatedAt($story);

    $response = $this->put("/stories/{$story->public_id}/theme", [
        'summary' => '語り継ぐこと',
        'description' => '星が降った夜の話。',
    ]);

    $response->assertRedirect('/login');
    expect(themeRows())->toBe([]);
    expect(storyUpdatedAt($story))->toBe($updatedAt);
});

test('テーマの無い作品で 2 項目を送ると 1 行作られ、テーマページへリダイレクトされて、トーストが付く', function () {
    $user = User::factory()->create();
    $story = createStoryUpdatedYesterday($user);
    $path = "/stories/{$story->public_id}/theme";

    $response = $this->actingAs($user)->from($path)->put($path, [
        'summary' => '語り継ぐこと',
        'description' => '星が降った夜の話。',
    ]);

    $response->assertRedirect($path);
    $response->assertSessionHasNoErrors();
    $response->assertInertiaFlash('toast.type', 'success');
    $response->assertInertiaFlash('toast.message', 'テーマを保存しました');
    $this->assertDatabaseCount('themes', 1);
    $this->assertDatabaseHas('themes', [
        'story_id' => $story->id,
        'summary' => '語り継ぐこと',
        'description' => '星が降った夜の話。',
    ]);
});

test('もう一度保存すると同じ行が更新され、同じユーザーのほかの作品のテーマは変わらない', function () {
    $user = User::factory()->create();
    $story = createStoryUpdatedYesterday($user);
    $otherStory = createStoryUpdatedYesterday($user, '海辺の図書館');
    $otherTheme = ThemeFactory::new()->create([
        'story_id' => $otherStory->id,
        'summary' => '待つこと',
        'description' => '本を返しに来ない人の話。',
    ]);
    $path = "/stories/{$story->public_id}/theme";

    $this->actingAs($user)->from($path)
        ->put($path, ['summary' => '最初のまとめ', 'description' => '最初の説明'])
        ->assertRedirect($path);
    $themeId = DB::table('themes')->where('story_id', $story->id)->value('id');

    $this->actingAs($user)->from($path)
        ->put($path, ['summary' => '次のまとめ', 'description' => '次の説明'])
        ->assertRedirect($path)
        ->assertSessionHasNoErrors();

    expect(themeRows())->toBe([
        [
            'id' => $otherTheme->id,
            'story_id' => $otherStory->id,
            'summary' => '待つこと',
            'description' => '本を返しに来ない人の話。',
        ],
        [
            'id' => $themeId,
            'story_id' => $story->id,
            'summary' => '次のまとめ',
            'description' => '次の説明',
        ],
    ]);
});

test('片方だけ書いて保存でき、空の項目は null になる', function (array $payload, array $saved) {
    $user = User::factory()->create();
    $story = createStoryUpdatedYesterday($user);
    $path = "/stories/{$story->public_id}/theme";

    $response = $this->actingAs($user)->from($path)->put($path, $payload);

    $response->assertRedirect($path);
    $response->assertSessionHasNoErrors();
    $this->assertDatabaseCount('themes', 1);
    $this->assertDatabaseHas('themes', ['story_id' => $story->id, ...$saved]);
})->with([
    'まとめだけ' => [
        ['summary' => '語り継ぐこと', 'description' => ''],
        ['summary' => '語り継ぐこと', 'description' => null],
    ],
    '説明だけ' => [
        ['summary' => '', 'description' => '星が降った夜の話。'],
        ['summary' => null, 'description' => '星が降った夜の話。'],
    ],
]);

test('テーマの無い作品を両方とも空で保存すると、2 項目とも null の行が作られる', function () {
    $user = User::factory()->create();
    $story = createStoryUpdatedYesterday($user);
    $path = "/stories/{$story->public_id}/theme";

    $response = $this->actingAs($user)->from($path)->put($path, ['summary' => '', 'description' => '']);

    $response->assertRedirect($path);
    $response->assertSessionHasNoErrors();
    $this->assertDatabaseCount('themes', 1);
    $this->assertDatabaseHas('themes', [
        'story_id' => $story->id,
        'summary' => null,
        'description' => null,
    ]);
});

test('テーマのある作品を両方とも空で保存すると、行は消えずに 2 項目とも null になる', function () {
    $user = User::factory()->create();
    $story = createStoryUpdatedYesterday($user);
    $theme = ThemeFactory::new()->create([
        'story_id' => $story->id,
        'summary' => '語り継ぐこと',
        'description' => '星が降った夜の話。',
    ]);
    $path = "/stories/{$story->public_id}/theme";

    $response = $this->actingAs($user)->from($path)->put($path, ['summary' => '', 'description' => '']);

    $response->assertRedirect($path);
    $response->assertSessionHasNoErrors();
    expect(themeRows())->toBe([
        ['id' => $theme->id, 'story_id' => $story->id, 'summary' => null, 'description' => null],
    ]);
});

test('前後の空白（半角・全角スペース・タブ・改行）は削って保存され、説明の途中の改行と空行は残る', function () {
    $user = User::factory()->create();
    $story = createStoryUpdatedYesterday($user);
    $path = "/stories/{$story->public_id}/theme";

    $response = $this->actingAs($user)->from($path)->put($path, [
        'summary' => "　 \t\n語り継ぐこと\n\t 　",
        'description' => "\n　 \t一行目\n二行目\n\n四行目\t 　\n",
    ]);

    $response->assertRedirect($path);
    $response->assertSessionHasNoErrors();
    expect(DB::table('themes')->pluck('summary')->all())->toBe(['語り継ぐこと']);
    expect(DB::table('themes')->pluck('description')->all())->toBe(["一行目\n二行目\n\n四行目"]);
});

test('空白だけの項目は null になる', function (string $blank) {
    $user = User::factory()->create();
    $story = createStoryUpdatedYesterday($user);
    $path = "/stories/{$story->public_id}/theme";

    $response = $this->actingAs($user)->from($path)->put($path, [
        'summary' => $blank,
        'description' => $blank,
    ]);

    $response->assertRedirect($path);
    $response->assertSessionHasNoErrors();
    $this->assertDatabaseCount('themes', 1);
    $this->assertDatabaseHas('themes', [
        'story_id' => $story->id,
        'summary' => null,
        'description' => null,
    ]);
})->with([
    '半角スペース' => ['   '],
    '全角スペース' => ['　　'],
    'タブと改行' => ["\t\n\n"],
]);

test('まとめは 100 文字、説明は 10,000 文字（全角）ちょうどまで、前後の空白を削った後で数えて保存できる', function (string $before, string $after) {
    $user = User::factory()->create();
    $story = createStoryUpdatedYesterday($user);
    $path = "/stories/{$story->public_id}/theme";
    $summary = str_repeat('あ', 100);
    $description = str_repeat('い', 10000);

    $response = $this->actingAs($user)->from($path)->put($path, [
        'summary' => $before.$summary.$after,
        'description' => $before.$description.$after,
    ]);

    $response->assertRedirect($path);
    $response->assertSessionHasNoErrors();
    expect(DB::table('themes')->pluck('summary')->all())->toBe([$summary]);
    expect(DB::table('themes')->pluck('description')->all())->toBe([$description]);
})->with([
    'ちょうど' => ['', ''],
    '前後に空白がある' => ['　　 ', " \t\n"],
]);

dataset('長すぎる項目', [
    'まとめが 101 文字' => [
        ['summary' => str_repeat('あ', 101), 'description' => '新しい説明'],
        'summary',
        '一言でのまとめは100文字以内で入力してください',
    ],
    '説明が 10,001 文字' => [
        ['summary' => '新しいまとめ', 'description' => str_repeat('い', 10001)],
        'description',
        '詳しい説明は10,000文字以内で入力してください',
    ],
]);

test('長すぎる項目があると、その項目だけがエラーになり、テーマの無い作品には何も保存されない', function (array $payload, string $field, string $message) {
    $user = User::factory()->create();
    $story = createStoryUpdatedYesterday($user);
    $updatedAt = storyUpdatedAt($story);
    $path = "/stories/{$story->public_id}/theme";

    $response = $this->actingAs($user)->from($path)->put($path, $payload);

    $response->assertRedirect($path);
    $response->assertSessionHasErrors([$field => $message]);
    $response->assertSessionDoesntHaveErrors(array_values(array_diff(['summary', 'description'], [$field])));
    expect(themeRows())->toBe([]);
    expect(storyUpdatedAt($story))->toBe($updatedAt);
})->with('長すぎる項目');

test('長すぎる項目があると、テーマのある作品では 2 項目とも前の値のまま変わらない', function (array $payload, string $field, string $message) {
    $user = User::factory()->create();
    $story = createStoryUpdatedYesterday($user);
    ThemeFactory::new()->create([
        'story_id' => $story->id,
        'summary' => '前のまとめ',
        'description' => '前の説明',
    ]);
    $updatedAt = storyUpdatedAt($story);
    $rows = themeRows();
    $path = "/stories/{$story->public_id}/theme";

    $response = $this->actingAs($user)->from($path)->put($path, $payload);

    $response->assertRedirect($path);
    $response->assertSessionHasErrors([$field => $message]);
    expect(themeRows())->toBe($rows);
    expect(storyUpdatedAt($story))->toBe($updatedAt);
})->with('長すぎる項目');

test('保存すると作品の updated_at が保存した時刻になり、作品一覧の先頭に出る', function (?array $current) {
    $user = User::factory()->create();
    $story = createStoryUpdatedYesterday($user);
    StoryFactory::new()->create([
        'user_id' => $user->id,
        'title' => '海辺の図書館',
        'updated_at' => Carbon::now()->subHour(),
    ]);

    if ($current !== null) {
        ThemeFactory::new()->create(['story_id' => $story->id, ...$current]);
    }

    $path = "/stories/{$story->public_id}/theme";
    // DB の timestamp は秒までしか持たない
    $before = Carbon::now()->startOfSecond();

    $this->actingAs($user)->from($path)
        ->put($path, ['summary' => '語り継ぐこと', 'description' => '星が降った夜の話。'])
        ->assertRedirect($path)
        ->assertSessionHasNoErrors();

    $updatedAt = Carbon::parse(storyUpdatedAt($story), 'UTC');
    expect($updatedAt->betweenIncluded($before, Carbon::now()))->toBeTrue();

    $this->actingAs($user)->get('/stories')->assertInertia(fn (Assert $page) => $page
        ->component('Story/Index')
        ->has('stories', 2)
        ->where('stories.0.publicId', $story->public_id)
    );
})->with([
    '初めて保存する' => [null],
    '内容を変えて保存する' => [['summary' => '前のまとめ', 'description' => '前の説明']],
    '内容を変えずに保存する' => [['summary' => '語り継ぐこと', 'description' => '星が降った夜の話。']],
]);

// ルートが無くても 404 になるので、404 を確かめるテストでは、同じ内容を持ち主が保存できることも確かめる
test('他人の作品に保存しようとすると 404 になり、テーマも作品の updated_at も変わらない', function (bool $hasTheme) {
    $userA = User::factory()->create();
    $userB = User::factory()->create();
    $storyOfB = createStoryUpdatedYesterday($userB, 'Bの作品');

    if ($hasTheme) {
        ThemeFactory::new()->create([
            'story_id' => $storyOfB->id,
            'summary' => 'Bのまとめ',
            'description' => 'Bの説明',
        ]);
    }

    $updatedAt = storyUpdatedAt($storyOfB);
    $rows = themeRows();
    $path = "/stories/{$storyOfB->public_id}/theme";
    $payload = ['summary' => '語り継ぐこと', 'description' => '星が降った夜の話。'];

    $this->actingAs($userA)->from($path)->put($path, $payload)->assertNotFound();

    expect(themeRows())->toBe($rows);
    expect(storyUpdatedAt($storyOfB))->toBe($updatedAt);

    $this->actingAs($userB)->from($path)->put($path, $payload)->assertRedirect($path);
})->with([
    'テーマのある作品' => [true],
    'テーマの無い作品' => [false],
]);

test('主キーの数字や、公開 ID と一致しない値で保存しようとすると 404 になり、何も変わらない', function (?string $value) {
    $user = User::factory()->create();
    $story = StoryFactory::new()->create([
        'user_id' => $user->id,
        'public_id' => 'q7RkZ2mWc9TbX4LpVn8Ys',
        'updated_at' => Carbon::now()->subDay(),
    ]);
    ThemeFactory::new()->create([
        'story_id' => $story->id,
        'summary' => '前のまとめ',
        'description' => '前の説明',
    ]);
    $invalid = $value ?? (string) $story->id;
    $updatedAt = storyUpdatedAt($story);
    $rows = themeRows();
    $path = '/stories/q7RkZ2mWc9TbX4LpVn8Ys/theme';
    $payload = ['summary' => '語り継ぐこと', 'description' => '星が降った夜の話。'];

    $this->actingAs($user)->put('/stories/'.rawurlencode($invalid).'/theme', $payload)->assertNotFound();

    expect(themeRows())->toBe($rows);
    expect(storyUpdatedAt($story))->toBe($updatedAt);

    $this->actingAs($user)->from($path)->put($path, $payload)->assertRedirect($path);
})->with([
    '自分の作品の主キー' => [null],
    '英字の大文字・小文字を入れ替えた値' => ['Q7rKz2MwC9tBx4lPvN8yS'],
    '存在しない公開 ID' => ['Zz0Yy1Xx2Ww3Vv4Uu5Tt6'],
    '20 文字（末尾の 1 文字が欠けている）' => ['q7RkZ2mWc9TbX4LpVn8Y'],
    '22 文字（末尾に 1 文字多い）' => ['q7RkZ2mWc9TbX4LpVn8Ys0'],
    // MySQL の ascii_bin は末尾の空白を無視して比べるので、DB の比較だけに任せると一致してしまう
    '22 文字（末尾に半角スペース）' => ['q7RkZ2mWc9TbX4LpVn8Ys '],
    '日本語だけ' => ['星降る街の記録'],
    '日本語を含む 21 文字' => ['q7RkZ2mWc9TbX4LpVn8Yあ'],
]);
