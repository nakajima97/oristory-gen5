<?php

use App\Models\User;
use Database\Factories\StoryFactory;
use Database\Factories\ThemeFactory;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->withoutVite();
});

test('未ログインでテーマページを開くと、作品があってもなくてもログイン画面へリダイレクトされる', function () {
    $story = StoryFactory::new()->create();
    $missingId = $story->id + 1000;

    $this->get("/stories/{$story->id}/theme")->assertRedirect('/login');
    $this->get("/stories/{$missingId}/theme")->assertRedirect('/login');
});

test('自分の作品で開くと Theme/Show が描画され、URL の id の作品とそのテーマが返る', function () {
    $userA = User::factory()->create();
    $userB = User::factory()->create();
    $themes = [
        ['title' => '星降る街の記録', 'summary' => '語り継ぐこと', 'description' => '星が降った夜の話。'],
        ['title' => '海辺の図書館', 'summary' => '待つこと', 'description' => '本を返しに来ない人の話。'],
        ['title' => '灰色の王国', 'summary' => '赦すこと', 'description' => '色を失った国の話。'],
    ];
    $stories = [];

    foreach ($themes as $theme) {
        $story = StoryFactory::new()->create(['user_id' => $userA->id, 'title' => $theme['title']]);
        ThemeFactory::new()->create([
            'story_id' => $story->id,
            'summary' => $theme['summary'],
            'description' => $theme['description'],
        ]);
        $stories[] = $story;
    }

    $storyOfB = StoryFactory::new()->create(['user_id' => $userB->id, 'title' => 'Bの作品']);
    ThemeFactory::new()->create(['story_id' => $storyOfB->id]);

    foreach ($themes as $i => $theme) {
        $response = $this->actingAs($userA)->get("/stories/{$stories[$i]->id}/theme");

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Theme/Show')
            ->where('story.id', $stories[$i]->id)
            ->where('story.title', $theme['title'])
            ->where('theme.summary', $theme['summary'])
            ->where('theme.description', $theme['description'])
        );
    }
});

test('story は id・title だけ、theme は summary・description だけを持つ', function () {
    $user = User::factory()->create();
    $story = StoryFactory::new()->create(['user_id' => $user->id, 'title' => '星降る街の記録']);
    ThemeFactory::new()->create([
        'story_id' => $story->id,
        'summary' => '語り継ぐこと',
        'description' => "一行目\n\n三行目",
    ]);

    $response = $this->actingAs($user)->get("/stories/{$story->id}/theme");

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->has('story', fn (Assert $props) => $props
            ->where('id', $story->id)
            ->where('title', '星降る街の記録')
        )
        ->has('theme', fn (Assert $props) => $props
            ->where('summary', '語り継ぐこと')
            ->where('description', "一行目\n\n三行目")
        )
    );
});

test('テーマがまだ無い作品では theme の 2 項目がどちらも null になり、開いただけでは themes に行は作られない', function () {
    $user = User::factory()->create();
    $story = StoryFactory::new()->create(['user_id' => $user->id]);

    $response = $this->actingAs($user)->get("/stories/{$story->id}/theme");

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('Theme/Show')
        ->has('theme', fn (Assert $props) => $props
            ->where('summary', null)
            ->where('description', null)
        )
    );
    $this->assertDatabaseCount('themes', 0);
});

// ルートが無くても 404 になるので、404 を確かめるテストでは、同じ画面が 200 で開けることも確かめる
test('他人の作品のテーマページを開くと 404 になる', function () {
    $userA = User::factory()->create();
    $userB = User::factory()->create();
    $storyOfB = StoryFactory::new()->create(['user_id' => $userB->id]);

    $this->actingAs($userB)->get("/stories/{$storyOfB->id}/theme")->assertOk();
    $this->actingAs($userA)->get("/stories/{$storyOfB->id}/theme")->assertNotFound();
});

test('存在しない id を開くと 404 になり、他人の作品を開いたときとステータスも本文も同じ', function () {
    // デバッグ用のエラー画面には URL などが載り、本文が必ず違ってしまう
    config(['app.debug' => false]);
    $userA = User::factory()->create();
    $userB = User::factory()->create();
    $storyOfA = StoryFactory::new()->create(['user_id' => $userA->id]);
    $storyOfB = StoryFactory::new()->create(['user_id' => $userB->id]);
    $missingId = $storyOfB->id + 1000;

    $this->actingAs($userA)->get("/stories/{$storyOfA->id}/theme")->assertOk();
    $missing = $this->actingAs($userA)->get("/stories/{$missingId}/theme");
    $others = $this->actingAs($userA)->get("/stories/{$storyOfB->id}/theme");

    $missing->assertNotFound();
    expect($others->getStatusCode())->toBe($missing->getStatusCode());
    expect($others->getContent())->toBe($missing->getContent());
});

test('id が数字でない、または桁が大きすぎると 404 になる', function (string $id) {
    $user = User::factory()->create();
    $story = StoryFactory::new()->create(['user_id' => $user->id]);

    $this->actingAs($user)->get("/stories/{$story->id}/theme")->assertOk();
    $this->actingAs($user)->get("/stories/{$id}/theme")->assertNotFound();
})->with([
    '数字でない' => ['abc'],
    '桁が大きすぎる' => ['99999999999999999999'],
]);
