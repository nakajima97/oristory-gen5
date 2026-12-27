<?php

use App\Models\Story;
use App\Models\User;
use Database\Factories\LocationFactory;
use Database\Factories\StoryFactory;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;

beforeEach(function () {
    $this->withoutVite();
});

// テストファイルの関数はグローバルなので、ほかのテストファイルの関数と名前が重なると全体が落ちる
function createStoryToStoreLocation(User $owner, string $publicId = 'q7RkZ2mWc9TbX4LpVn8Ys'): Story
{
    return StoryFactory::new()->create([
        'user_id' => $owner->id,
        'public_id' => $publicId,
        'updated_at' => Carbon::now()->subDay(),
    ]);
}

/**
 * @return list<array<string, mixed>>
 */
function storedLocations(): array
{
    return DB::table('locations')
        ->orderBy('id')
        ->get(['story_id', 'name', 'description'])
        ->map(fn (stdClass $row): array => (array) $row)
        ->all();
}

/**
 * @return array<int, string>
 */
function storyUpdatedAtsOnLocationStore(): array
{
    return DB::table('stories')->orderBy('id')->pluck('updated_at', 'id')->all();
}

test('未ログインで登録するとログイン画面へリダイレクトされ、何も保存されない', function () {
    $story = createStoryToStoreLocation(User::factory()->create());
    $updatedAts = storyUpdatedAtsOnLocationStore();

    $response = $this->post("/stories/{$story->public_id}/locations", [
        'name' => '湖畔の記録所',
        'description' => '石造りの建物。',
    ]);

    $response->assertRedirect('/login');
    expect(storedLocations())->toBe([]);
    expect(storyUpdatedAtsOnLocationStore())->toBe($updatedAts);
});

test('名前と説明を送ると、その作品の舞台が 1 件増え、一覧へリダイレクトされて、トーストが付く', function () {
    $user = User::factory()->create();
    $story = createStoryToStoreLocation($user);
    $otherStory = createStoryToStoreLocation($user, 'B3hNfJ6sUe1GdKw5QaMx0');
    LocationFactory::new()->create(['story_id' => $otherStory->id, 'name' => '閲覧室', 'description' => '海の見える部屋。']);
    LocationFactory::new()->create(['story_id' => $story->id, 'name' => '灯台', 'description' => null]);
    $path = "/stories/{$story->public_id}/locations";

    $response = $this->actingAs($user)->from("{$path}/create")->post($path, [
        'name' => '湖畔の記録所',
        'description' => "一行目\n\n三行目",
    ]);

    $response->assertRedirect($path);
    $response->assertSessionHasNoErrors();
    $response->assertInertiaFlash('toast.type', 'success');
    $response->assertInertiaFlash('toast.message', '舞台を登録しました');
    expect(storedLocations())->toBe([
        ['story_id' => $otherStory->id, 'name' => '閲覧室', 'description' => '海の見える部屋。'],
        ['story_id' => $story->id, 'name' => '灯台', 'description' => null],
        ['story_id' => $story->id, 'name' => '湖畔の記録所', 'description' => "一行目\n\n三行目"],
    ]);
});

test('登録した舞台には 21 文字の公開 ID が付き、その公開 ID で編集ページを開ける', function () {
    $user = User::factory()->create();
    $story = createStoryToStoreLocation($user);
    $path = "/stories/{$story->public_id}/locations";

    $this->actingAs($user)->post($path, ['name' => '湖畔の記録所', 'description' => ''])->assertRedirect($path);

    $publicId = DB::table('locations')->sole()->public_id;
    expect(strlen($publicId))->toBe(21);
    $this->actingAs($user)->get("{$path}/{$publicId}/edit")->assertInertia(fn (Assert $page) => $page
        ->component('Location/Edit')
        ->where('location.name', '湖畔の記録所')
    );
});

test('同じ作品に同じ名前の舞台を登録できる', function () {
    $user = User::factory()->create();
    $story = createStoryToStoreLocation($user);
    $path = "/stories/{$story->public_id}/locations";

    foreach (['一つ目', '二つ目'] as $description) {
        $this->actingAs($user)
            ->post($path, ['name' => '湖畔の記録所', 'description' => $description])
            ->assertRedirect($path)
            ->assertSessionHasNoErrors();
    }

    expect(storedLocations())->toBe([
        ['story_id' => $story->id, 'name' => '湖畔の記録所', 'description' => '一つ目'],
        ['story_id' => $story->id, 'name' => '湖畔の記録所', 'description' => '二つ目'],
    ]);
});

test('説明が空か空白だけでも登録でき、null になる', function (string $blank) {
    $user = User::factory()->create();
    $story = createStoryToStoreLocation($user);
    $path = "/stories/{$story->public_id}/locations";

    $response = $this->actingAs($user)->post($path, ['name' => '湖畔の記録所', 'description' => $blank]);

    $response->assertRedirect($path);
    $response->assertSessionHasNoErrors();
    expect(storedLocations())->toBe([
        ['story_id' => $story->id, 'name' => '湖畔の記録所', 'description' => null],
    ]);
})->with('空になる説明');

test('登録では、名前と説明の前後の空白（半角・全角スペース・タブ・改行）は削られ、説明の途中の改行と空行は残る', function () {
    $user = User::factory()->create();
    $story = createStoryToStoreLocation($user);
    $path = "/stories/{$story->public_id}/locations";

    $response = $this->actingAs($user)->post($path, [
        'name' => "\n　 \t湖畔の 記録所\t 　\n",
        'description' => "\n　 \t一行目\n二行目\n\n四行目\t 　\n",
    ]);

    $response->assertRedirect($path);
    $response->assertSessionHasNoErrors();
    expect(storedLocations())->toBe([
        ['story_id' => $story->id, 'name' => '湖畔の 記録所', 'description' => "一行目\n二行目\n\n四行目"],
    ]);
});

test('名前 100 文字・説明 10,000 文字（全角）ちょうどまで、前後の空白を削った後で数えて登録できる', function (string $before, string $after) {
    $user = User::factory()->create();
    $story = createStoryToStoreLocation($user);
    $path = "/stories/{$story->public_id}/locations";
    $name = str_repeat('あ', 100);
    $description = str_repeat('い', 10000);

    $response = $this->actingAs($user)->post($path, [
        'name' => $before.$name.$after,
        'description' => $before.$description.$after,
    ]);

    $response->assertRedirect($path);
    $response->assertSessionHasNoErrors();
    expect(storedLocations())->toBe([
        ['story_id' => $story->id, 'name' => $name, 'description' => $description],
    ]);
})->with('上限ちょうどの前後に付ける空白');

test('登録の入力が決まりに合わなければエラーになり、舞台も作品の updated_at も変わらない', function (array $payload, array $errors) {
    $user = User::factory()->create();
    $story = createStoryToStoreLocation($user);
    LocationFactory::new()->create(['story_id' => $story->id]);
    $rows = storedLocations();
    $updatedAts = storyUpdatedAtsOnLocationStore();
    $path = "/stories/{$story->public_id}/locations";

    $response = $this->actingAs($user)->from("{$path}/create")->post($path, $payload);

    $response->assertRedirect("{$path}/create");
    $response->assertSessionHasErrors($errors);
    expect(storedLocations())->toBe($rows);
    expect(storyUpdatedAtsOnLocationStore())->toBe($updatedAts);
})->with('エラーになる入力');

test('登録すると作品の updated_at が保存した時刻になり、作品一覧の先頭に出る', function () {
    $user = User::factory()->create();
    $story = createStoryToStoreLocation($user);
    StoryFactory::new()->create(['user_id' => $user->id, 'updated_at' => Carbon::now()->subHour()]);
    $path = "/stories/{$story->public_id}/locations";
    // DB の timestamp は秒までしか持たない
    $before = Carbon::now()->startOfSecond();

    $this->actingAs($user)
        ->post($path, ['name' => '湖畔の記録所', 'description' => ''])
        ->assertRedirect($path)
        ->assertSessionHasNoErrors();

    $updatedAt = Carbon::parse(storyUpdatedAtsOnLocationStore()[$story->id], 'UTC');
    expect($updatedAt->betweenIncluded($before, Carbon::now()))->toBeTrue();

    $this->actingAs($user)->get('/stories')->assertInertia(fn (Assert $page) => $page
        ->component('Story/Index')
        ->has('stories', 2)
        ->where('stories.0.publicId', $story->public_id)
    );
});

// ルートが無くても 404 になるので、404 を確かめるテストでは、同じ内容を持ち主が登録できることも確かめる
test('他人の作品に登録しようとすると 404 になり、舞台も作品の updated_at も変わらない', function () {
    $userA = User::factory()->create();
    $userB = User::factory()->create();
    $storyOfB = createStoryToStoreLocation($userB);
    LocationFactory::new()->create(['story_id' => $storyOfB->id]);
    $rows = storedLocations();
    $updatedAts = storyUpdatedAtsOnLocationStore();
    $path = "/stories/{$storyOfB->public_id}/locations";
    $payload = ['name' => '湖畔の記録所', 'description' => '石造りの建物。'];

    $this->actingAs($userA)->post($path, $payload)->assertNotFound();

    expect(storedLocations())->toBe($rows);
    expect(storyUpdatedAtsOnLocationStore())->toBe($updatedAts);

    $this->actingAs($userB)->post($path, $payload)->assertRedirect($path);
});

test('作品の公開 ID と一致しない値で登録しようとすると 404 になり、何も変わらない', function (?string $value) {
    $user = User::factory()->create();
    $story = createStoryToStoreLocation($user);
    LocationFactory::new()->create(['story_id' => $story->id]);
    $invalid = rawurlencode($value ?? (string) $story->id);
    $rows = storedLocations();
    $updatedAts = storyUpdatedAtsOnLocationStore();
    $path = "/stories/{$story->public_id}/locations";
    $payload = ['name' => '湖畔の記録所', 'description' => '石造りの建物。'];

    $this->actingAs($user)->post("/stories/{$invalid}/locations", $payload)->assertNotFound();

    expect(storedLocations())->toBe($rows);
    expect(storyUpdatedAtsOnLocationStore())->toBe($updatedAts);

    $this->actingAs($user)->post($path, $payload)->assertRedirect($path);
})->with('作品の公開 ID と一致しない値');
