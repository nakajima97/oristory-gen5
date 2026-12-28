<?php

use App\Models\User;
use Database\Factories\StoryFactory;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->withoutVite();
});

test('未ログインで舞台の登録ページを開くと、作品があってもなくてもログイン画面へリダイレクトされる', function () {
    $story = StoryFactory::new()->create();

    $this->get("/stories/{$story->public_id}/locations/create")->assertRedirect('/login');
    $this->get('/stories/Zz0Yy1Xx2Ww3Vv4Uu5Tt6/locations/create')->assertRedirect('/login');
});

test('自分の作品で開くと Location/Create が描画され、story は publicId・title だけを持つ', function () {
    $user = User::factory()->create();
    StoryFactory::new()->create(['user_id' => $user->id, 'title' => '海辺の図書館']);
    $story = StoryFactory::new()->create(['user_id' => $user->id, 'title' => '星降る街の記録']);

    $response = $this->actingAs($user)->get("/stories/{$story->public_id}/locations/create");

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('Location/Create')
        ->has('story', fn (Assert $props) => $props
            ->where('publicId', $story->public_id)
            ->where('title', '星降る街の記録')
        )
    );
});

// ルートが無くても 404 になるので、404 を確かめるテストでは、同じ画面が 200 で開けることも確かめる
test('他人の作品の舞台の登録ページは 404 になる', function () {
    $userA = User::factory()->create();
    $userB = User::factory()->create();
    $storyOfB = StoryFactory::new()->create(['user_id' => $userB->id]);
    $path = "/stories/{$storyOfB->public_id}/locations/create";

    $this->actingAs($userB)->get($path)->assertOk();
    $this->actingAs($userA)->get($path)->assertNotFound();
});

test('作品の公開 ID と一致しない値で舞台の登録ページを開くと 404 になる', function (?string $value) {
    $user = User::factory()->create();
    $story = StoryFactory::new()->create(['user_id' => $user->id, 'public_id' => 'q7RkZ2mWc9TbX4LpVn8Ys']);
    $invalid = rawurlencode($value ?? (string) $story->id);

    $this->actingAs($user)->get('/stories/q7RkZ2mWc9TbX4LpVn8Ys/locations/create')->assertOk();
    $this->actingAs($user)->get("/stories/{$invalid}/locations/create")->assertNotFound();
})->with('作品の公開 ID と一致しない値');
