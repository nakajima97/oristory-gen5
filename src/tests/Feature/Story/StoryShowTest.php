<?php

use App\Models\Story;
use App\Models\User;
use Database\Factories\StoryFactory;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->withoutVite();
});

function createStoryOwnedBy(User $owner, string $title): Story
{
    return StoryFactory::new()->create([
        'user_id' => $owner->id,
        'title' => $title,
        'updated_at' => Carbon::parse('2026-12-20 09:05:00', 'UTC'),
    ]);
}

function missingStoryId(): int
{
    return (int) DB::table('stories')->max('id') + 1000;
}

test('未ログインで作品詳細を開くと、作品があってもなくてもログイン画面へリダイレクトされる', function () {
    $story = createStoryOwnedBy(User::factory()->create(), '星降る街の記録');

    $this->get("/stories/{$story->id}")->assertRedirect('/login');
    $this->get('/stories/'.missingStoryId())->assertRedirect('/login');
});

test('自分の作品を開くと Story/Show が描画され、URL の id の作品が返る', function () {
    $userA = User::factory()->create();
    $userB = User::factory()->create();
    $stories = [
        createStoryOwnedBy($userA, '星降る街の記録'),
        createStoryOwnedBy($userA, '海辺の図書館'),
        createStoryOwnedBy($userA, '灰色の王国'),
    ];
    createStoryOwnedBy($userB, 'Bの作品');

    foreach ($stories as $story) {
        $response = $this->actingAs($userA)->get("/stories/{$story->id}");

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Story/Show')
            ->where('story.title', $story->title)
        );
    }
});

test('story は id・title・updatedAt だけを持ち、updatedAt は Asia/Tokyo の YYYY/MM/DD HH:mm', function () {
    $user = User::factory()->create();
    $story = createStoryOwnedBy($user, '星降る街の記録');

    $response = $this->actingAs($user)->get("/stories/{$story->id}");

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->has('story', fn (Assert $props) => $props
            ->where('id', $story->id)
            ->where('title', '星降る街の記録')
            ->where('updatedAt', '2026/12/20 18:05')
        )
    );
});

// ルートが無くても 404 になるので、404 を確かめるテストでは、同じ画面が 200 で開けることも確かめる
test('別のユーザーの作品を開くと 404 になる', function () {
    $userA = User::factory()->create();
    $userB = User::factory()->create();
    $storyOfB = createStoryOwnedBy($userB, 'Bの作品');

    $this->actingAs($userB)->get("/stories/{$storyOfB->id}")->assertOk();
    $this->actingAs($userA)->get("/stories/{$storyOfB->id}")->assertNotFound();
});

test('存在しない id を開くと 404 になり、別のユーザーの作品を開いたときとステータスも本文も同じ', function () {
    // デバッグ用のエラー画面には URL などが載り、本文が必ず違ってしまう
    config(['app.debug' => false]);
    $userA = User::factory()->create();
    $userB = User::factory()->create();
    $storyOfA = createStoryOwnedBy($userA, 'Aの作品');
    $storyOfB = createStoryOwnedBy($userB, 'Bの作品');

    $this->actingAs($userA)->get("/stories/{$storyOfA->id}")->assertOk();
    $missing = $this->actingAs($userA)->get('/stories/'.missingStoryId());
    $others = $this->actingAs($userA)->get("/stories/{$storyOfB->id}");

    $missing->assertNotFound();
    expect($others->getStatusCode())->toBe($missing->getStatusCode());
    expect($others->getContent())->toBe($missing->getContent());
});

test('id が数字でない、または桁が大きすぎると 404 になる', function (string $path) {
    $user = User::factory()->create();
    $story = createStoryOwnedBy($user, '星降る街の記録');

    $this->actingAs($user)->get("/stories/{$story->id}")->assertOk();
    $this->actingAs($user)->get($path)->assertNotFound();
})->with([
    '数字でない' => ['/stories/abc'],
    '桁が大きすぎる' => ['/stories/99999999999999999999'],
]);
