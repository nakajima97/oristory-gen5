<?php

use App\Models\Story;
use App\Models\User;
use Database\Factories\StoryFactory;
use Illuminate\Support\Carbon;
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

const MISSING_PUBLIC_ID = 'Zz0Yy1Xx2Ww3Vv4Uu5Tt6';

test('未ログインで作品詳細を開くと、作品があってもなくてもログイン画面へリダイレクトされる', function () {
    $story = createStoryOwnedBy(User::factory()->create(), '星降る街の記録');

    $this->get("/stories/{$story->public_id}")->assertRedirect('/login');
    $this->get('/stories/'.MISSING_PUBLIC_ID)->assertRedirect('/login');
});

test('自分の作品を開くと Story/Show が描画され、URL の公開 ID の作品が返る', function () {
    $userA = User::factory()->create();
    $userB = User::factory()->create();
    $stories = [
        createStoryOwnedBy($userA, '星降る街の記録'),
        createStoryOwnedBy($userA, '海辺の図書館'),
        createStoryOwnedBy($userA, '灰色の王国'),
    ];
    createStoryOwnedBy($userB, 'Bの作品');

    foreach ($stories as $story) {
        $response = $this->actingAs($userA)->get("/stories/{$story->public_id}");

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Story/Show')
            ->where('story.title', $story->title)
        );
    }
});

test('story は publicId・title・updatedAt だけを持ち、publicId はその作品の公開 ID で、updatedAt は Asia/Tokyo の YYYY/MM/DD HH:mm', function () {
    $user = User::factory()->create();
    $story = createStoryOwnedBy($user, '星降る街の記録');

    $response = $this->actingAs($user)->get("/stories/{$story->public_id}");

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->has('story', fn (Assert $props) => $props
            ->where('publicId', $story->public_id)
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

    $this->actingAs($userB)->get("/stories/{$storyOfB->public_id}")->assertOk();
    $this->actingAs($userA)->get("/stories/{$storyOfB->public_id}")->assertNotFound();
});

test('存在しない公開 ID を開くと 404 になり、別のユーザーの作品を開いたときとステータスも本文も同じ', function () {
    // デバッグ用のエラー画面には URL などが載り、本文が必ず違ってしまう
    config(['app.debug' => false]);
    $userA = User::factory()->create();
    $userB = User::factory()->create();
    $storyOfA = createStoryOwnedBy($userA, 'Aの作品');
    $storyOfB = createStoryOwnedBy($userB, 'Bの作品');

    $this->actingAs($userA)->get("/stories/{$storyOfA->public_id}")->assertOk();
    $missing = $this->actingAs($userA)->get('/stories/'.MISSING_PUBLIC_ID);
    $others = $this->actingAs($userA)->get("/stories/{$storyOfB->public_id}");

    $missing->assertNotFound();
    expect($others->getStatusCode())->toBe($missing->getStatusCode());
    expect($others->getContent())->toBe($missing->getContent());
});

test('自分の作品でも、主キーの数字で開くと 404 になる', function () {
    $user = User::factory()->create();
    $story = createStoryOwnedBy($user, '星降る街の記録');

    $this->actingAs($user)->get("/stories/{$story->public_id}")->assertOk();
    $this->actingAs($user)->get("/stories/{$story->id}")->assertNotFound();
});

test('公開 ID と一致しない値で開くと 404 になる', function (string $value) {
    $user = User::factory()->create();
    StoryFactory::new()->create(['user_id' => $user->id, 'public_id' => 'q7RkZ2mWc9TbX4LpVn8Ys']);

    $this->actingAs($user)->get('/stories/q7RkZ2mWc9TbX4LpVn8Ys')->assertOk();
    $this->actingAs($user)->get('/stories/'.rawurlencode($value))->assertNotFound();
})->with([
    '英字の大文字・小文字を入れ替えた値' => ['Q7rKz2MwC9tBx4lPvN8yS'],
    '20 文字（末尾の 1 文字が欠けている）' => ['q7RkZ2mWc9TbX4LpVn8Y'],
    '22 文字（末尾に 1 文字多い）' => ['q7RkZ2mWc9TbX4LpVn8Ys0'],
    // MySQL の ascii_bin は末尾の空白を無視して比べるので、DB の比較だけに任せると一致してしまう
    '22 文字（末尾に半角スペース）' => ['q7RkZ2mWc9TbX4LpVn8Ys '],
    '日本語だけ' => ['星降る街の記録'],
    '日本語を含む 21 文字' => ['q7RkZ2mWc9TbX4LpVn8Yあ'],
]);

test('共通データの auth.user に users.id は含まれず、name と email は含まれる', function () {
    $user = User::factory()->create();
    $story = createStoryOwnedBy($user, '星降る街の記録');

    $response = $this->actingAs($user)->get("/stories/{$story->public_id}");

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('Story/Show')
        ->missing('auth.user.id')
        ->where('auth.user.name', $user->name)
        ->where('auth.user.email', $user->email)
    );
});
