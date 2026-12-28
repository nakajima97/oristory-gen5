<?php

use App\Models\User;
use Database\Factories\LocationFactory;
use Database\Factories\StoryFactory;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->withoutVite();
});

test('未ログインで舞台の編集ページを開くと、舞台があってもなくてもログイン画面へリダイレクトされる', function () {
    $story = StoryFactory::new()->create();
    $location = LocationFactory::new()->create(['story_id' => $story->id]);

    $this->get("/stories/{$story->public_id}/locations/{$location->public_id}/edit")->assertRedirect('/login');
    $this->get("/stories/{$story->public_id}/locations/Zz0Yy1Xx2Ww3Vv4Uu5Tt6/edit")->assertRedirect('/login');
    $this->get("/stories/Zz0Yy1Xx2Ww3Vv4Uu5Tt6/locations/{$location->public_id}/edit")->assertRedirect('/login');
});

test('自分の舞台で開くと Location/Edit が描画され、location は publicId・name・description だけ、story は publicId・title だけを持つ', function (?string $description) {
    $user = User::factory()->create();
    $story = StoryFactory::new()->create(['user_id' => $user->id, 'title' => '星降る街の記録']);
    LocationFactory::new()->create(['story_id' => $story->id, 'name' => '灯台']);
    $location = LocationFactory::new()->create([
        'story_id' => $story->id,
        'name' => '湖畔の記録所',
        'description' => $description,
    ]);

    $response = $this->actingAs($user)->get("/stories/{$story->public_id}/locations/{$location->public_id}/edit");

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('Location/Edit')
        ->has('story', fn (Assert $props) => $props
            ->where('publicId', $story->public_id)
            ->where('title', '星降る街の記録')
        )
        ->has('location', fn (Assert $props) => $props
            ->where('publicId', $location->public_id)
            ->where('name', '湖畔の記録所')
            ->where('description', $description)
        )
    );
})->with([
    '改行のある説明' => ["一行目\n\n三行目"],
    '10,000 文字の説明' => [str_repeat('あ', 10000)],
    '未記入' => [null],
]);

// ルートが無くても 404 になるので、404 を確かめるテストでは、同じ画面が 200 で開けることも確かめる
test('他人の作品の舞台の編集ページは 404 になる', function () {
    $userA = User::factory()->create();
    $userB = User::factory()->create();
    $storyOfB = StoryFactory::new()->create(['user_id' => $userB->id]);
    $locationOfB = LocationFactory::new()->create(['story_id' => $storyOfB->id]);
    $path = "/stories/{$storyOfB->public_id}/locations/{$locationOfB->public_id}/edit";

    $this->actingAs($userB)->get($path)->assertOk();
    $this->actingAs($userA)->get($path)->assertNotFound();
});

test('自分の作品の URL で、その作品のものでない舞台を指すと、編集ページは 404 になる', function (bool $own) {
    $user = User::factory()->create();
    $otherOwner = $own ? $user : User::factory()->create();
    $story = StoryFactory::new()->create(['user_id' => $user->id]);
    $location = LocationFactory::new()->create(['story_id' => $story->id]);
    $otherStory = StoryFactory::new()->create(['user_id' => $otherOwner->id]);
    $otherLocation = LocationFactory::new()->create(['story_id' => $otherStory->id]);
    $path = "/stories/{$story->public_id}/locations";

    $this->actingAs($user)->get("{$path}/{$location->public_id}/edit")->assertOk();
    $this->actingAs($user)->get("{$path}/{$otherLocation->public_id}/edit")->assertNotFound();
})->with([
    '自分の別の作品の舞台' => [true],
    '他人の舞台' => [false],
]);

test('作品の公開 ID と一致しない値で舞台の編集ページを開くと 404 になる', function (?string $value) {
    $user = User::factory()->create();
    $story = StoryFactory::new()->create(['user_id' => $user->id, 'public_id' => 'q7RkZ2mWc9TbX4LpVn8Ys']);
    $location = LocationFactory::new()->create(['story_id' => $story->id]);
    $invalid = rawurlencode($value ?? (string) $story->id);

    $this->actingAs($user)->get("/stories/q7RkZ2mWc9TbX4LpVn8Ys/locations/{$location->public_id}/edit")->assertOk();
    $this->actingAs($user)->get("/stories/{$invalid}/locations/{$location->public_id}/edit")->assertNotFound();
})->with('作品の公開 ID と一致しない値');

test('舞台の公開 ID と一致しない値で舞台の編集ページを開くと 404 になる', function (?string $value) {
    $user = User::factory()->create();
    $story = StoryFactory::new()->create(['user_id' => $user->id]);
    $location = LocationFactory::new()->create(['story_id' => $story->id, 'public_id' => 'H4kTz8NqYb2WvJ6cRx1Pd']);
    $invalid = rawurlencode($value ?? (string) $location->id);
    $path = "/stories/{$story->public_id}/locations";

    $this->actingAs($user)->get("{$path}/H4kTz8NqYb2WvJ6cRx1Pd/edit")->assertOk();
    $this->actingAs($user)->get("{$path}/{$invalid}/edit")->assertNotFound();
})->with('舞台の公開 ID と一致しない値');
