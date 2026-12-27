<?php

use App\Models\User;
use Database\Factories\EraFactory;
use Database\Factories\StoryFactory;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->withoutVite();
});

test('未ログインで時代背景ページを開くと、作品があってもなくてもログイン画面へリダイレクトされる', function () {
    $story = StoryFactory::new()->create();

    $this->get("/stories/{$story->public_id}/era")->assertRedirect('/login');
    $this->get('/stories/Zz0Yy1Xx2Ww3Vv4Uu5Tt6/era')->assertRedirect('/login');
});

test('自分の作品で開くと Era/Show が描画され、URL の公開 ID の作品とその時代背景が返る', function () {
    $userA = User::factory()->create();
    $userB = User::factory()->create();
    $eras = [
        ['title' => '星降る街の記録', 'description' => '星が降った夜から三十年。'],
        ['title' => '海辺の図書館', 'description' => '船が主な交通手段だった頃。'],
        ['title' => '灰色の王国', 'description' => '王が色を禁じた時代。'],
    ];
    $stories = [];

    foreach ($eras as $era) {
        $story = StoryFactory::new()->create(['user_id' => $userA->id, 'title' => $era['title']]);
        EraFactory::new()->create(['story_id' => $story->id, 'description' => $era['description']]);
        $stories[] = $story;
    }

    $storyOfB = StoryFactory::new()->create(['user_id' => $userB->id, 'title' => 'Bの作品']);
    EraFactory::new()->create(['story_id' => $storyOfB->id]);

    foreach ($eras as $i => $era) {
        $response = $this->actingAs($userA)->get("/stories/{$stories[$i]->public_id}/era");

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Era/Show')
            ->where('story.publicId', $stories[$i]->public_id)
            ->where('story.title', $era['title'])
            ->where('era.description', $era['description'])
        );
    }
});

test('story は publicId・title だけを持ち、publicId はその作品の公開 ID で、era は description だけを持つ', function () {
    $user = User::factory()->create();
    $story = StoryFactory::new()->create(['user_id' => $user->id, 'title' => '星降る街の記録']);
    EraFactory::new()->create(['story_id' => $story->id, 'description' => "一行目\n\n三行目"]);

    $response = $this->actingAs($user)->get("/stories/{$story->public_id}/era");

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->has('story', fn (Assert $props) => $props
            ->where('publicId', $story->public_id)
            ->where('title', '星降る街の記録')
        )
        ->has('era', fn (Assert $props) => $props
            ->where('description', "一行目\n\n三行目")
        )
    );
});

test('時代背景がまだ無い作品では era.description が null になり、開いただけでは eras に行は作られない', function () {
    $user = User::factory()->create();
    $story = StoryFactory::new()->create(['user_id' => $user->id]);

    $response = $this->actingAs($user)->get("/stories/{$story->public_id}/era");

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('Era/Show')
        ->has('era', fn (Assert $props) => $props->where('description', null))
    );
    $this->assertDatabaseCount('eras', 0);
});

// ルートが無くても 404 になるので、404 を確かめるテストでは、同じ画面が 200 で開けることも確かめる
test('他人の作品と存在しない公開 ID は 404 になり、ステータスも本文も同じ', function () {
    // デバッグ用のエラー画面には URL などが載り、本文が必ず違ってしまう
    config(['app.debug' => false]);
    $userA = User::factory()->create();
    $userB = User::factory()->create();
    $storyOfB = StoryFactory::new()->create(['user_id' => $userB->id]);

    $this->actingAs($userB)->get("/stories/{$storyOfB->public_id}/era")->assertOk();
    $others = $this->actingAs($userA)->get("/stories/{$storyOfB->public_id}/era");
    $missing = $this->actingAs($userA)->get('/stories/Zz0Yy1Xx2Ww3Vv4Uu5Tt6/era');

    $others->assertNotFound();
    $missing->assertNotFound();
    expect($others->getContent())->toBe($missing->getContent());
});

test('自分の作品でも、主キーの数字で開くと 404 になる', function () {
    $user = User::factory()->create();
    $story = StoryFactory::new()->create(['user_id' => $user->id]);

    $this->actingAs($user)->get("/stories/{$story->public_id}/era")->assertOk();
    $this->actingAs($user)->get("/stories/{$story->id}/era")->assertNotFound();
});

test('公開 ID と一致しない値で開くと 404 になる', function (string $value) {
    $user = User::factory()->create();
    StoryFactory::new()->create(['user_id' => $user->id, 'public_id' => 'q7RkZ2mWc9TbX4LpVn8Ys']);

    $this->actingAs($user)->get('/stories/q7RkZ2mWc9TbX4LpVn8Ys/era')->assertOk();
    $this->actingAs($user)->get('/stories/'.rawurlencode($value).'/era')->assertNotFound();
})->with([
    '英字の大文字・小文字を入れ替えた値' => ['Q7rKz2MwC9tBx4lPvN8yS'],
    '20 文字（末尾の 1 文字が欠けている）' => ['q7RkZ2mWc9TbX4LpVn8Y'],
    '22 文字（末尾に 1 文字多い）' => ['q7RkZ2mWc9TbX4LpVn8Ys0'],
    // MySQL の ascii_bin は末尾の空白を無視して比べるので、DB の比較だけに任せると一致してしまう
    '22 文字（末尾に半角スペース）' => ['q7RkZ2mWc9TbX4LpVn8Ys '],
    '日本語だけ' => ['星降る街の記録'],
    '日本語を含む 21 文字' => ['q7RkZ2mWc9TbX4LpVn8Yあ'],
]);
