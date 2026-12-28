<?php

use App\Models\User;
use Database\Factories\LocationFactory;
use Database\Factories\StoryFactory;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->withoutVite();
});

test('未ログインで舞台の一覧を開くと、作品があってもなくてもログイン画面へリダイレクトされる', function () {
    $story = StoryFactory::new()->create();

    $this->get("/stories/{$story->public_id}/locations")->assertRedirect('/login');
    $this->get('/stories/Zz0Yy1Xx2Ww3Vv4Uu5Tt6/locations')->assertRedirect('/login');
});

test('自分の作品で開くと Location/Index が描画され、その作品の舞台だけが登録した順に並ぶ', function () {
    $userA = User::factory()->create();
    $userB = User::factory()->create();
    $story = StoryFactory::new()->create(['user_id' => $userA->id, 'title' => '星降る街の記録']);
    $otherStory = StoryFactory::new()->create(['user_id' => $userA->id, 'title' => '海辺の図書館']);
    $storyOfB = StoryFactory::new()->create(['user_id' => $userB->id, 'title' => 'Bの作品']);

    foreach ([
        [$story, '湖畔の記録所'],
        [$otherStory, '閲覧室'],
        [$story, '灯台'],
        [$storyOfB, 'Bの舞台'],
        [$story, '夜市'],
    ] as [$owner, $name]) {
        LocationFactory::new()->create(['story_id' => $owner->id, 'name' => $name]);
    }

    foreach ([
        [$story, ['湖畔の記録所', '灯台', '夜市']],
        [$otherStory, ['閲覧室']],
    ] as [$opened, $names]) {
        $response = $this->actingAs($userA)->get("/stories/{$opened->public_id}/locations");

        $response->assertOk();
        $response->assertInertia(fn (Assert $page) => $page
            ->component('Location/Index')
            ->where('story.publicId', $opened->public_id)
            ->where('story.title', $opened->title)
        );
        expect(array_column($response->inertiaProps('locations'), 'name'))->toBe($names);
    }
});

test('舞台を編集しても、並ぶ順番は変わらない', function () {
    $user = User::factory()->create();
    $story = StoryFactory::new()->create(['user_id' => $user->id]);
    $publicIds = [];

    foreach (['湖畔の記録所', '灯台', '夜市'] as $name) {
        $publicIds[] = LocationFactory::new()->create(['story_id' => $story->id, 'name' => $name])->public_id;
    }

    $path = "/stories/{$story->public_id}/locations";

    foreach ([1 => '灯台の跡', 0 => '湖底の記録所'] as $i => $name) {
        $this->travel(1)->minutes();
        $this->actingAs($user)
            ->put("{$path}/{$publicIds[$i]}", ['name' => $name, 'description' => ''])
            ->assertRedirect("{$path}/{$publicIds[$i]}/edit")
            ->assertSessionHasNoErrors();
    }

    $response = $this->actingAs($user)->get($path);

    $response->assertOk();
    expect(array_column($response->inertiaProps('locations'), 'name'))->toBe(['湖底の記録所', '灯台の跡', '夜市']);
});

test('舞台が無ければ locations は空の配列になる', function () {
    $user = User::factory()->create();
    $story = StoryFactory::new()->create(['user_id' => $user->id]);

    $response = $this->actingAs($user)->get("/stories/{$story->public_id}/locations");

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('Location/Index')
        ->where('locations', [])
    );
});

test('story は publicId・title だけ、locations の各要素は publicId・name・descriptionExcerpt だけを持つ', function () {
    $user = User::factory()->create();
    $story = StoryFactory::new()->create(['user_id' => $user->id, 'title' => '星降る街の記録']);
    $location = LocationFactory::new()->create([
        'story_id' => $story->id,
        'name' => '湖畔の記録所',
        'description' => "一行目\n\n三行目",
    ]);

    $response = $this->actingAs($user)->get("/stories/{$story->public_id}/locations");

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->has('story', fn (Assert $props) => $props
            ->where('publicId', $story->public_id)
            ->where('title', '星降る街の記録')
        )
        ->has('locations', 1, fn (Assert $props) => $props
            ->where('publicId', $location->public_id)
            ->where('name', '湖畔の記録所')
            ->where('descriptionExcerpt', "一行目\n\n三行目")
        )
    );
});

test('descriptionExcerpt は説明の先頭 300 文字で、「…」は足さず、未記入なら null になる', function (?string $description, ?string $excerpt) {
    $user = User::factory()->create();
    $story = StoryFactory::new()->create(['user_id' => $user->id]);
    LocationFactory::new()->create(['story_id' => $story->id, 'description' => $description]);

    $response = $this->actingAs($user)->get("/stories/{$story->public_id}/locations");

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->has('locations', 1)
        ->where('locations.0.descriptionExcerpt', $excerpt)
    );
})->with([
    '未記入' => [null, null],
    '300 文字ちょうど' => [str_repeat('あ', 299).'い', str_repeat('あ', 299).'い'],
    '301 文字' => [str_repeat('あ', 299).'いう', str_repeat('あ', 299).'い'],
    '10,000 文字' => [str_repeat('あ', 10000), str_repeat('あ', 300)],
    '300 文字目が改行' => [str_repeat('あ', 299)."\nう", str_repeat('あ', 299)."\n"],
]);

// ルートが無くても 404 になるので、404 を確かめるテストでは、同じ画面が 200 で開けることも確かめる
test('他人の作品の舞台の一覧は 404 になる', function () {
    $userA = User::factory()->create();
    $userB = User::factory()->create();
    $storyOfB = StoryFactory::new()->create(['user_id' => $userB->id]);
    LocationFactory::new()->create(['story_id' => $storyOfB->id]);
    $path = "/stories/{$storyOfB->public_id}/locations";

    $this->actingAs($userB)->get($path)->assertOk();
    $this->actingAs($userA)->get($path)->assertNotFound();
});

test('作品の公開 ID と一致しない値で舞台の一覧を開くと 404 になる', function (?string $value) {
    $user = User::factory()->create();
    $story = StoryFactory::new()->create(['user_id' => $user->id, 'public_id' => 'q7RkZ2mWc9TbX4LpVn8Ys']);
    $invalid = rawurlencode($value ?? (string) $story->id);

    $this->actingAs($user)->get('/stories/q7RkZ2mWc9TbX4LpVn8Ys/locations')->assertOk();
    $this->actingAs($user)->get("/stories/{$invalid}/locations")->assertNotFound();
})->with('作品の公開 ID と一致しない値');
