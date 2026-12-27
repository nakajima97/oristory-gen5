<?php

use App\Models\Story;
use App\Models\User;
use Database\Factories\EraFactory;
use Database\Factories\StoryFactory;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->withoutVite();
});

// テストファイルの関数はグローバルなので、ほかのテストファイルの関数と名前が重なると全体が落ちる
function createEraStoryUpdatedYesterday(User $owner, string $title = '星降る街の記録'): Story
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
function eraRows(): array
{
    return DB::table('eras')
        ->orderBy('id')
        ->get(['id', 'story_id', 'description'])
        ->map(fn (stdClass $row): array => (array) $row)
        ->all();
}

function eraStoryUpdatedAt(Story $story): string
{
    return DB::table('stories')->where('id', $story->id)->value('updated_at');
}

test('未ログインで保存するとログイン画面へリダイレクトされ、何も保存されない', function () {
    $story = createEraStoryUpdatedYesterday(User::factory()->create());
    $updatedAt = eraStoryUpdatedAt($story);

    $response = $this->put("/stories/{$story->public_id}/era", ['description' => '星が降った夜から三十年。']);

    $response->assertRedirect('/login');
    expect(eraRows())->toBe([]);
    expect(eraStoryUpdatedAt($story))->toBe($updatedAt);
});

test('時代背景の無い作品で説明を送ると 1 行作られ、時代背景ページへリダイレクトされて、トーストが付く', function () {
    $user = User::factory()->create();
    $story = createEraStoryUpdatedYesterday($user);
    $path = "/stories/{$story->public_id}/era";

    $response = $this->actingAs($user)->from($path)->put($path, ['description' => '星が降った夜から三十年。']);

    $response->assertRedirect($path);
    $response->assertSessionHasNoErrors();
    $response->assertInertiaFlash('toast.type', 'success');
    $response->assertInertiaFlash('toast.message', '時代背景を保存しました');
    $this->assertDatabaseCount('eras', 1);
    $this->assertDatabaseHas('eras', [
        'story_id' => $story->id,
        'description' => '星が降った夜から三十年。',
    ]);
});

test('もう一度保存すると同じ行が更新され、同じユーザーのほかの作品の時代背景は変わらない', function () {
    $user = User::factory()->create();
    $story = createEraStoryUpdatedYesterday($user);
    $otherStory = createEraStoryUpdatedYesterday($user, '海辺の図書館');
    $otherEra = EraFactory::new()->create([
        'story_id' => $otherStory->id,
        'description' => '船が主な交通手段だった頃。',
    ]);
    $path = "/stories/{$story->public_id}/era";

    $this->actingAs($user)->from($path)
        ->put($path, ['description' => '最初の説明'])
        ->assertRedirect($path);
    $eraId = DB::table('eras')->where('story_id', $story->id)->value('id');

    $this->actingAs($user)->from($path)
        ->put($path, ['description' => '次の説明'])
        ->assertRedirect($path)
        ->assertSessionHasNoErrors();

    expect(eraRows())->toBe([
        ['id' => $otherEra->id, 'story_id' => $otherStory->id, 'description' => '船が主な交通手段だった頃。'],
        ['id' => $eraId, 'story_id' => $story->id, 'description' => '次の説明'],
    ]);
});

test('時代背景の無い作品を空で保存すると、description が null の行が作られる', function () {
    $user = User::factory()->create();
    $story = createEraStoryUpdatedYesterday($user);
    $path = "/stories/{$story->public_id}/era";

    $response = $this->actingAs($user)->from($path)->put($path, ['description' => '']);

    $response->assertRedirect($path);
    $response->assertSessionHasNoErrors();
    $this->assertDatabaseCount('eras', 1);
    $this->assertDatabaseHas('eras', ['story_id' => $story->id, 'description' => null]);
});

test('時代背景のある作品を空で保存すると、行は消えずに description が null になる', function () {
    $user = User::factory()->create();
    $story = createEraStoryUpdatedYesterday($user);
    $era = EraFactory::new()->create(['story_id' => $story->id, 'description' => '前の説明']);
    $path = "/stories/{$story->public_id}/era";

    $response = $this->actingAs($user)->from($path)->put($path, ['description' => '']);

    $response->assertRedirect($path);
    $response->assertSessionHasNoErrors();
    expect(eraRows())->toBe([
        ['id' => $era->id, 'story_id' => $story->id, 'description' => null],
    ]);
});

test('前後の空白（半角・全角スペース・タブ・改行）は削って保存され、途中の改行と空行は残る', function () {
    $user = User::factory()->create();
    $story = createEraStoryUpdatedYesterday($user);
    $path = "/stories/{$story->public_id}/era";

    $response = $this->actingAs($user)->from($path)->put($path, [
        'description' => "\n　 \t一行目\n二行目\n\n四行目\t 　\n",
    ]);

    $response->assertRedirect($path);
    $response->assertSessionHasNoErrors();
    expect(DB::table('eras')->pluck('description')->all())->toBe(["一行目\n二行目\n\n四行目"]);
});

test('空白だけなら null になる', function (string $blank) {
    $user = User::factory()->create();
    $story = createEraStoryUpdatedYesterday($user);
    $path = "/stories/{$story->public_id}/era";

    $response = $this->actingAs($user)->from($path)->put($path, ['description' => $blank]);

    $response->assertRedirect($path);
    $response->assertSessionHasNoErrors();
    $this->assertDatabaseCount('eras', 1);
    $this->assertDatabaseHas('eras', ['story_id' => $story->id, 'description' => null]);
})->with([
    '半角スペース' => ['   '],
    '全角スペース' => ['　　'],
    'タブと改行' => ["\t\n\n"],
]);

test('10,000 文字（全角）ちょうどまで、前後の空白を削った後で数えて保存できる', function (string $before, string $after) {
    $user = User::factory()->create();
    $story = createEraStoryUpdatedYesterday($user);
    $path = "/stories/{$story->public_id}/era";
    $description = str_repeat('あ', 10000);

    $response = $this->actingAs($user)->from($path)->put($path, [
        'description' => $before.$description.$after,
    ]);

    $response->assertRedirect($path);
    $response->assertSessionHasNoErrors();
    expect(DB::table('eras')->pluck('description')->all())->toBe([$description]);
})->with([
    'ちょうど' => ['', ''],
    '前後に空白がある' => ['　　 ', " \t\n"],
]);

test('10,001 文字ならエラーになり、時代背景も作品の updated_at も変わらない', function (bool $hasEra) {
    $user = User::factory()->create();
    $story = createEraStoryUpdatedYesterday($user);

    if ($hasEra) {
        EraFactory::new()->create(['story_id' => $story->id, 'description' => '前の説明']);
    }

    $updatedAt = eraStoryUpdatedAt($story);
    $rows = eraRows();
    $path = "/stories/{$story->public_id}/era";

    $response = $this->actingAs($user)->from($path)->put($path, [
        'description' => str_repeat('あ', 10001),
    ]);

    $response->assertRedirect($path);
    $response->assertSessionHasErrors(['description' => '説明は10,000文字以内で入力してください']);
    expect(eraRows())->toBe($rows);
    expect(eraStoryUpdatedAt($story))->toBe($updatedAt);
})->with([
    '時代背景の無い作品' => [false],
    '時代背景のある作品' => [true],
]);

test('保存すると作品の updated_at が保存した時刻になり、作品一覧の先頭に出る', function (?string $current) {
    $user = User::factory()->create();
    $story = createEraStoryUpdatedYesterday($user);
    StoryFactory::new()->create([
        'user_id' => $user->id,
        'title' => '海辺の図書館',
        'updated_at' => Carbon::now()->subHour(),
    ]);

    if ($current !== null) {
        EraFactory::new()->create(['story_id' => $story->id, 'description' => $current]);
    }

    $path = "/stories/{$story->public_id}/era";
    // DB の timestamp は秒までしか持たない
    $before = Carbon::now()->startOfSecond();

    $this->actingAs($user)->from($path)
        ->put($path, ['description' => '星が降った夜から三十年。'])
        ->assertRedirect($path)
        ->assertSessionHasNoErrors();

    $updatedAt = Carbon::parse(eraStoryUpdatedAt($story), 'UTC');
    expect($updatedAt->betweenIncluded($before, Carbon::now()))->toBeTrue();

    $this->actingAs($user)->get('/stories')->assertInertia(fn (Assert $page) => $page
        ->component('Story/Index')
        ->has('stories', 2)
        ->where('stories.0.publicId', $story->public_id)
    );
})->with([
    '初めて保存する' => [null],
    '内容を変えて保存する' => ['前の説明'],
    '内容を変えずに保存する' => ['星が降った夜から三十年。'],
]);

// ルートが無くても 404 になるので、404 を確かめるテストでは、同じ内容を持ち主が保存できることも確かめる
test('他人の作品に保存しようとすると 404 になり、時代背景も作品の updated_at も変わらない', function (bool $hasEra) {
    $userA = User::factory()->create();
    $userB = User::factory()->create();
    $storyOfB = createEraStoryUpdatedYesterday($userB, 'Bの作品');

    if ($hasEra) {
        EraFactory::new()->create(['story_id' => $storyOfB->id, 'description' => 'Bの説明']);
    }

    $updatedAt = eraStoryUpdatedAt($storyOfB);
    $rows = eraRows();
    $path = "/stories/{$storyOfB->public_id}/era";
    $payload = ['description' => '星が降った夜から三十年。'];

    $this->actingAs($userA)->from($path)->put($path, $payload)->assertNotFound();

    expect(eraRows())->toBe($rows);
    expect(eraStoryUpdatedAt($storyOfB))->toBe($updatedAt);

    $this->actingAs($userB)->from($path)->put($path, $payload)->assertRedirect($path);
})->with([
    '時代背景のある作品' => [true],
    '時代背景の無い作品' => [false],
]);

test('主キーの数字や、公開 ID と一致しない値で保存しようとすると 404 になり、何も変わらない', function (?string $value) {
    $user = User::factory()->create();
    $story = StoryFactory::new()->create([
        'user_id' => $user->id,
        'public_id' => 'q7RkZ2mWc9TbX4LpVn8Ys',
        'updated_at' => Carbon::now()->subDay(),
    ]);
    EraFactory::new()->create(['story_id' => $story->id, 'description' => '前の説明']);
    $invalid = $value ?? (string) $story->id;
    $updatedAt = eraStoryUpdatedAt($story);
    $rows = eraRows();
    $path = '/stories/q7RkZ2mWc9TbX4LpVn8Ys/era';
    $payload = ['description' => '星が降った夜から三十年。'];

    $this->actingAs($user)->put('/stories/'.rawurlencode($invalid).'/era', $payload)->assertNotFound();

    expect(eraRows())->toBe($rows);
    expect(eraStoryUpdatedAt($story))->toBe($updatedAt);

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
