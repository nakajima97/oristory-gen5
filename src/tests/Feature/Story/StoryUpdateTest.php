<?php

use App\Models\User;
use Database\Factories\CharacterFactory;
use Database\Factories\LocationFactory;
use Database\Factories\StoryFactory;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->withoutVite();
});

const RENAMED_STORY_ID = 'q7RkZ2mWc9TbX4LpVn8Ys';

const RENAMED_STORY_PATH = '/stories/'.RENAMED_STORY_ID;

const RENAMED_STORY_CHARACTER_ID = 'K8vMd3XqTf6RzN1sLb5Yw';

const RENAMED_STORY_LOCATION_ID = 'e2HgPu7JcW9aQx4VoZk0B';

function createRenamedStory(): User
{
    $user = User::factory()->create();

    StoryFactory::new()->create([
        'public_id' => RENAMED_STORY_ID,
        'user_id' => $user->id,
        'title' => '星降る街の記録',
        'created_at' => Carbon::now()->subDays(2),
        'updated_at' => Carbon::now()->subDay(),
    ]);
    StoryFactory::new()->create([
        'user_id' => $user->id,
        'title' => '海辺の図書館',
        'created_at' => Carbon::now()->subDays(2),
        'updated_at' => Carbon::now()->subHour(),
    ]);
    StoryFactory::new()->create([
        'title' => 'ほかの人の作品',
        'created_at' => Carbon::now()->subDays(2),
        'updated_at' => Carbon::now()->subDay(),
    ]);

    return $user;
}

/**
 * @return array<string, array<string, mixed>>
 */
function storyRowsByPublicId(): array
{
    return DB::table('stories')
        ->orderBy('id')
        ->get()
        ->mapWithKeys(fn (stdClass $row): array => [$row->public_id => (array) $row])
        ->all();
}

test('自分の作品に新しいタイトルを送ると、その作品のタイトルだけが変わり、作品詳細へリダイレクトされて、トーストが付く', function () {
    $user = createRenamedStory();
    $expected = storyRowsByPublicId();
    $expected[RENAMED_STORY_ID]['title'] = '流星の町の記録';

    $response = $this->actingAs($user)
        ->from('/stories')
        ->put(RENAMED_STORY_PATH, ['title' => '流星の町の記録']);

    $response->assertRedirect(RENAMED_STORY_PATH);
    $response->assertSessionHasNoErrors();
    $response->assertInertiaFlash('toast.type', 'success');
    $response->assertInertiaFlash('toast.message', 'タイトルを保存しました');

    $actual = storyRowsByPublicId();
    // 保存した作品の updated_at は変わるのが正しく、別のテストで確かめる
    unset($expected[RENAMED_STORY_ID]['updated_at'], $actual[RENAMED_STORY_ID]['updated_at']);
    expect($actual)->toBe($expected);
});

test('保存した後に開くと、作品のタイトルが出るどのページにも新しいタイトルが渡る', function (string $path, string $component, string $prop) {
    $user = createRenamedStory();
    $storyId = DB::table('stories')->where('public_id', RENAMED_STORY_ID)->value('id');
    CharacterFactory::new()->create(['story_id' => $storyId, 'public_id' => RENAMED_STORY_CHARACTER_ID]);
    LocationFactory::new()->create(['story_id' => $storyId, 'public_id' => RENAMED_STORY_LOCATION_ID]);

    $this->actingAs($user)
        ->put(RENAMED_STORY_PATH, ['title' => '流星の町の記録'])
        ->assertRedirect(RENAMED_STORY_PATH);

    $response = $this->actingAs($user)->get($path);

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component($component)
        ->where($prop, '流星の町の記録')
    );
})->with([
    '作品詳細' => [RENAMED_STORY_PATH, 'Story/Show', 'story.title'],
    '作品一覧' => ['/stories', 'Story/Index', 'stories.0.title'],
    'テーマ' => [RENAMED_STORY_PATH.'/theme', 'Theme/Show', 'story.title'],
    '時代背景' => [RENAMED_STORY_PATH.'/era', 'Era/Show', 'story.title'],
    '舞台の一覧' => [RENAMED_STORY_PATH.'/locations', 'Location/Index', 'story.title'],
    '舞台の追加' => [RENAMED_STORY_PATH.'/locations/create', 'Location/Create', 'story.title'],
    '舞台の編集' => [RENAMED_STORY_PATH.'/locations/'.RENAMED_STORY_LOCATION_ID.'/edit', 'Location/Edit', 'story.title'],
    'モチーフ' => [RENAMED_STORY_PATH.'/motifs', 'Motif/Index', 'story.title'],
    '登場人物の一覧' => [RENAMED_STORY_PATH.'/characters', 'Character/Index', 'story.title'],
    '登場人物の追加' => [RENAMED_STORY_PATH.'/characters/create', 'Character/Create', 'story.title'],
    '登場人物の詳細' => [RENAMED_STORY_PATH.'/characters/'.RENAMED_STORY_CHARACTER_ID, 'Character/Show', 'story.title'],
    '用語集' => [RENAMED_STORY_PATH.'/terms', 'Term/Index', 'story.title'],
    '参考文献' => [RENAMED_STORY_PATH.'/references', 'Reference/Index', 'story.title'],
    '構成' => [RENAMED_STORY_PATH.'/structure', 'Structure/Show', 'story.title'],
]);

test('保存すると作品の updated_at が保存した時刻になり、作品一覧の先頭に出る', function (string $title) {
    $user = createRenamedStory();
    // DB の timestamp は秒までしか持たない
    $before = Carbon::now()->startOfSecond();

    $this->actingAs($user)
        ->put(RENAMED_STORY_PATH, ['title' => $title])
        ->assertRedirect(RENAMED_STORY_PATH)
        ->assertSessionHasNoErrors();

    $updatedAt = Carbon::parse(storyRowsByPublicId()[RENAMED_STORY_ID]['updated_at'], 'UTC');
    expect($updatedAt->betweenIncluded($before, Carbon::now()))->toBeTrue();

    $this->actingAs($user)->get('/stories')->assertInertia(fn (Assert $page) => $page
        ->component('Story/Index')
        ->has('stories', 2)
        ->where('stories.0.publicId', RENAMED_STORY_ID)
    );
})->with([
    'タイトルを変えて保存する' => ['流星の町の記録'],
    'タイトルを変えずに保存する' => ['星降る街の記録'],
]);

test('前後の空白（半角・全角スペース・タブ・改行）は削って保存される', function () {
    $user = createRenamedStory();

    $this->actingAs($user)
        ->put(RENAMED_STORY_PATH, ['title' => "　 \t\n流星の町の記録\n\t 　"])
        ->assertRedirect(RENAMED_STORY_PATH)
        ->assertSessionHasNoErrors();

    expect(storyRowsByPublicId()[RENAMED_STORY_ID]['title'])->toBe('流星の町の記録');
});

test('空白を削った後で 100 文字（全角）ちょうどのタイトルは保存できる', function (string $before, string $after) {
    $user = createRenamedStory();
    $title = str_repeat('あ', 100);

    $this->actingAs($user)
        ->put(RENAMED_STORY_PATH, ['title' => $before.$title.$after])
        ->assertRedirect(RENAMED_STORY_PATH)
        ->assertSessionHasNoErrors();

    expect(storyRowsByPublicId()[RENAMED_STORY_ID]['title'])->toBe($title);
})->with([
    'ちょうど' => ['', ''],
    '前後に空白がある' => ['　　 ', " \t\n"],
]);

test('入力の決まりに合わないタイトルはエラーになり、タイトルも最終更新も変わらない', function (array $payload, string $message) {
    $user = createRenamedStory();
    $rows = storyRowsByPublicId();

    $response = $this->actingAs($user)
        ->from(RENAMED_STORY_PATH)
        ->put(RENAMED_STORY_PATH, $payload);

    $response->assertRedirect(RENAMED_STORY_PATH);
    $response->assertSessionHasErrors(['title' => $message]);
    expect(storyRowsByPublicId())->toBe($rows);
})->with([
    '送らない' => [[], 'タイトルを入力してください'],
    '空文字' => [['title' => ''], 'タイトルを入力してください'],
    '半角スペースだけ' => [['title' => '   '], 'タイトルを入力してください'],
    '全角スペースだけ' => [['title' => '　　'], 'タイトルを入力してください'],
    'タブと改行だけ' => [['title' => "\t\n"], 'タイトルを入力してください'],
    '101 文字' => [['title' => str_repeat('あ', 101)], 'タイトルは100文字以内で入力してください'],
    '空白を削った後で 101 文字' => [['title' => '　 '.str_repeat('あ', 101)." \n"], 'タイトルは100文字以内で入力してください'],
]);

test('自分のほかの作品と同じタイトルでも保存できる', function () {
    $user = createRenamedStory();

    $this->actingAs($user)
        ->put(RENAMED_STORY_PATH, ['title' => '海辺の図書館'])
        ->assertRedirect(RENAMED_STORY_PATH)
        ->assertSessionHasNoErrors();

    expect(DB::table('stories')->where('user_id', $user->id)->pluck('title')->all())
        ->toBe(['海辺の図書館', '海辺の図書館']);
});

test('リクエストの user_id と public_id は無視され、持ち主も公開 ID も変わらない', function () {
    $user = createRenamedStory();
    $other = User::factory()->create();

    $this->actingAs($user)
        ->put(RENAMED_STORY_PATH, [
            'title' => '流星の町の記録',
            'user_id' => $other->id,
            'public_id' => 'B3hNfJ6sUe1GdKw5QaMx0',
        ])
        ->assertRedirect(RENAMED_STORY_PATH)
        ->assertSessionHasNoErrors();

    $this->assertDatabaseCount('stories', 3);
    $this->assertDatabaseHas('stories', [
        'public_id' => RENAMED_STORY_ID,
        'user_id' => $user->id,
        'title' => '流星の町の記録',
    ]);
});

test('未ログインならログイン画面へリダイレクトされ、何も変わらない', function (string $publicId) {
    createRenamedStory();
    $rows = storyRowsByPublicId();

    $this->put("/stories/{$publicId}", ['title' => '流星の町の記録'])->assertRedirect('/login');

    expect(storyRowsByPublicId())->toBe($rows);
})->with([
    '作品がある' => [RENAMED_STORY_ID],
    '作品がない' => ['Zz0Yy1Xx2Ww3Vv4Uu5Tt6'],
]);

// 保存の処理が無くても 404 になりうるので、正しい相手なら保存できることも確かめる
test('他人の作品なら 404 になり、何も変わらない', function () {
    $owner = createRenamedStory();
    $rows = storyRowsByPublicId();

    $this->actingAs(User::factory()->create())
        ->put(RENAMED_STORY_PATH, ['title' => '流星の町の記録'])
        ->assertNotFound();

    expect(storyRowsByPublicId())->toBe($rows);

    $this->actingAs($owner)
        ->put(RENAMED_STORY_PATH, ['title' => '流星の町の記録'])
        ->assertRedirect(RENAMED_STORY_PATH);
});

test('主キーの数字や、公開 ID と一致しない値なら 404 になり、何も変わらない', function (?string $value) {
    $user = createRenamedStory();
    $rows = storyRowsByPublicId();
    $invalid = $value ?? (string) $rows[RENAMED_STORY_ID]['id'];

    $this->actingAs($user)
        ->put('/stories/'.rawurlencode($invalid), ['title' => '流星の町の記録'])
        ->assertNotFound();

    expect(storyRowsByPublicId())->toBe($rows);

    $this->actingAs($user)
        ->put(RENAMED_STORY_PATH, ['title' => '流星の町の記録'])
        ->assertRedirect(RENAMED_STORY_PATH);
})->with([
    '自分の作品の主キー' => [null],
    '存在しない公開 ID' => ['Zz0Yy1Xx2Ww3Vv4Uu5Tt6'],
    '英字の大文字・小文字を入れ替えた値' => ['Q7rKz2MwC9tBx4lPvN8yS'],
    '20 文字（末尾の 1 文字が欠けている）' => ['q7RkZ2mWc9TbX4LpVn8Y'],
    '22 文字（末尾に 1 文字多い）' => ['q7RkZ2mWc9TbX4LpVn8Ys0'],
    // MySQL の ascii_bin は末尾の空白を無視して比べるので、DB の比較だけに任せると一致してしまう
    '22 文字（末尾に半角スペース）' => ['q7RkZ2mWc9TbX4LpVn8Ys '],
    '日本語だけ' => ['星降る街の記録'],
    '日本語を含む 21 文字' => ['q7RkZ2mWc9TbX4LpVn8Yあ'],
]);
