<?php

use App\Models\User;
use Database\Factories\StoryFactory;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->withoutVite();
});

function createStoryUpdatedAt(User $owner, string $title, string $updatedAtUtc): void
{
    StoryFactory::new()->create([
        'user_id' => $owner->id,
        'title' => $title,
        'updated_at' => Carbon::parse($updatedAtUtc, 'UTC'),
    ]);
}

test('未ログインで作品一覧を開くとログイン画面へリダイレクトされる', function () {
    $response = $this->get('/stories');

    $response->assertRedirect('/login');
});

test('ログイン済みで作品一覧を開くと Story/Index が描画される', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->get('/stories');

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('Story/Index'));
});

test('自分の作品だけが更新日時の新しい順に並ぶ', function () {
    $userA = User::factory()->create();
    $userB = User::factory()->create();

    createStoryUpdatedAt($userA, '真ん中の作品', '2026-12-10 00:00:00');
    createStoryUpdatedAt($userB, 'Bの新しい作品', '2026-12-31 00:00:00');
    createStoryUpdatedAt($userA, '新しい作品', '2026-12-20 09:05:00');
    createStoryUpdatedAt($userB, 'Bの古い作品', '2026-01-01 00:00:00');
    createStoryUpdatedAt($userA, '古い作品', '2026-11-01 12:00:00');

    $response = $this->actingAs($userA)->get('/stories');

    $response->assertInertia(fn (Assert $page) => $page
        ->component('Story/Index')
        ->has('stories', 3)
        ->where('stories.0.title', '新しい作品')
        ->where('stories.1.title', '真ん中の作品')
        ->where('stories.2.title', '古い作品')
    );
});

test('更新日時が同じ作品どうしは id の大きい順に並ぶ', function () {
    $user = User::factory()->create();

    createStoryUpdatedAt($user, '先に作った作品', '2026-12-20 09:05:00');
    createStoryUpdatedAt($user, '後に作った作品', '2026-12-20 09:05:00');
    createStoryUpdatedAt($user, '最後に作った作品', '2026-12-20 09:05:00');

    $response = $this->actingAs($user)->get('/stories');

    $response->assertInertia(fn (Assert $page) => $page
        ->has('stories', 3)
        ->where('stories.0.title', '最後に作った作品')
        ->where('stories.1.title', '後に作った作品')
        ->where('stories.2.title', '先に作った作品')
    );
});

test('各要素は id・title・updatedAt だけを持ち、updatedAt は Asia/Tokyo の YYYY/MM/DD HH:mm', function () {
    $user = User::factory()->create();
    createStoryUpdatedAt($user, '星降る街の記録', '2026-12-20 09:05:00');
    $storyId = DB::table('stories')->where('title', '星降る街の記録')->value('id');

    $response = $this->actingAs($user)->get('/stories');

    $response->assertInertia(fn (Assert $page) => $page
        ->has('stories', 1)
        ->has('stories.0', fn (Assert $story) => $story
            ->where('id', $storyId)
            ->where('title', '星降る街の記録')
            ->where('updatedAt', '2026/12/20 18:05')
        )
    );
});

test('作品が 0 件のユーザーでは stories が空の配列になる', function () {
    $user = User::factory()->create();
    createStoryUpdatedAt(User::factory()->create(), '別のユーザーの作品', '2026-12-20 09:05:00');

    $response = $this->actingAs($user)->get('/stories');

    $response->assertInertia(fn (Assert $page) => $page
        ->component('Story/Index')
        ->where('stories', [])
    );
});
