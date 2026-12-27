<?php

use App\Models\User;
use Database\Factories\StoryFactory;
use Illuminate\Support\Carbon;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->withoutVite();
});

function createStoryUpdatedAt(User $owner, string $title, string $updatedAtUtc, string $publicId): void
{
    StoryFactory::new()->create([
        'public_id' => $publicId,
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

    createStoryUpdatedAt($userA, '真ん中の作品', '2026-12-10 00:00:00', 'a1AAAAAAAAAAAAAAAAAAA');
    createStoryUpdatedAt($userB, 'Bの新しい作品', '2026-12-31 00:00:00', 'b1AAAAAAAAAAAAAAAAAAA');
    createStoryUpdatedAt($userA, '新しい作品', '2026-12-20 09:05:00', 'm1AAAAAAAAAAAAAAAAAAA');
    createStoryUpdatedAt($userB, 'Bの古い作品', '2026-01-01 00:00:00', 'b2AAAAAAAAAAAAAAAAAAA');
    createStoryUpdatedAt($userA, '古い作品', '2026-11-01 12:00:00', 'z1AAAAAAAAAAAAAAAAAAA');

    $response = $this->actingAs($userA)->get('/stories');

    $response->assertInertia(fn (Assert $page) => $page
        ->component('Story/Index')
        ->has('stories', 3)
        ->where('stories.0.title', '新しい作品')
        ->where('stories.1.title', '真ん中の作品')
        ->where('stories.2.title', '古い作品')
    );
});

// public_id の順で並べる実装では通らないよう、公開 ID の順と作った順をずらしている
test('更新日時が同じ作品どうしは、後に作った作品が先に並ぶ', function () {
    $user = User::factory()->create();

    createStoryUpdatedAt($user, '先に作った作品', '2026-12-20 09:05:00', 'mAAAAAAAAAAAAAAAAAAAA');
    createStoryUpdatedAt($user, '後に作った作品', '2026-12-20 09:05:00', 'zAAAAAAAAAAAAAAAAAAAA');
    createStoryUpdatedAt($user, '最後に作った作品', '2026-12-20 09:05:00', 'aAAAAAAAAAAAAAAAAAAAA');

    $response = $this->actingAs($user)->get('/stories');

    $response->assertInertia(fn (Assert $page) => $page
        ->has('stories', 3)
        ->where('stories.0.title', '最後に作った作品')
        ->where('stories.1.title', '後に作った作品')
        ->where('stories.2.title', '先に作った作品')
    );
});

test('各要素は publicId・title・updatedAt だけを持ち、publicId はその作品の公開 ID で、updatedAt は Asia/Tokyo の YYYY/MM/DD HH:mm', function () {
    $user = User::factory()->create();
    createStoryUpdatedAt($user, '星降る街の記録', '2026-12-20 09:05:00', 'q7RkZ2mWc9TbX4LpVn8Ys');
    createStoryUpdatedAt($user, '海辺の図書館', '2026-12-18 00:30:00', 'B3hNfJ6sUe1GdKw5QaMx0');

    $response = $this->actingAs($user)->get('/stories');

    $response->assertInertia(fn (Assert $page) => $page
        ->has('stories', 2)
        ->has('stories.0', fn (Assert $story) => $story
            ->where('publicId', 'q7RkZ2mWc9TbX4LpVn8Ys')
            ->where('title', '星降る街の記録')
            ->where('updatedAt', '2026/12/20 18:05')
        )
        ->has('stories.1', fn (Assert $story) => $story
            ->where('publicId', 'B3hNfJ6sUe1GdKw5QaMx0')
            ->where('title', '海辺の図書館')
            ->where('updatedAt', '2026/12/18 09:30')
        )
    );
});

test('作品が 0 件のユーザーでは stories が空の配列になる', function () {
    $user = User::factory()->create();
    createStoryUpdatedAt(User::factory()->create(), '別のユーザーの作品', '2026-12-20 09:05:00', 'q7RkZ2mWc9TbX4LpVn8Ys');

    $response = $this->actingAs($user)->get('/stories');

    $response->assertInertia(fn (Assert $page) => $page
        ->component('Story/Index')
        ->where('stories', [])
    );
});

test('共通データの auth.user に users.id は含まれず、name と email は含まれる', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->get('/stories');

    $response->assertInertia(fn (Assert $page) => $page
        ->component('Story/Index')
        ->missing('auth.user.id')
        ->where('auth.user.name', $user->name)
        ->where('auth.user.email', $user->email)
    );
});
