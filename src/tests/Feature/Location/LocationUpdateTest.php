<?php

use App\Models\Location;
use App\Models\User;
use Database\Factories\LocationFactory;
use Database\Factories\StoryFactory;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;

const LOCATION_UPDATE_PATH = '/stories/q7RkZ2mWc9TbX4LpVn8Ys/locations/H4kTz8NqYb2WvJ6cRx1Pd';

beforeEach(function () {
    $this->withoutVite();
});

// テストファイルの関数はグローバルなので、ほかのテストファイルの関数と名前が重なると全体が落ちる
/**
 * 公開 ID を省くと、LOCATION_UPDATE_PATH が指す舞台を作る
 */
function createLocationToUpdate(
    User $owner,
    string $storyPublicId = 'q7RkZ2mWc9TbX4LpVn8Ys',
    string $publicId = 'H4kTz8NqYb2WvJ6cRx1Pd',
): Location {
    $story = StoryFactory::new()->create([
        'user_id' => $owner->id,
        'public_id' => $storyPublicId,
        'updated_at' => Carbon::now()->subDay(),
    ]);

    return LocationFactory::new()->create([
        'story_id' => $story->id,
        'public_id' => $publicId,
        'name' => '前の名前',
        'description' => '前の説明',
    ]);
}

/**
 * @return array<int, array<string, mixed>>
 */
function locationRowsById(): array
{
    return DB::table('locations')
        ->orderBy('id')
        ->get(['id', 'public_id', 'story_id', 'name', 'description'])
        ->mapWithKeys(fn (stdClass $row): array => [$row->id => (array) $row])
        ->all();
}

/**
 * @return array<int, string>
 */
function storyUpdatedAtsOnLocationUpdate(): array
{
    return DB::table('stories')->orderBy('id')->pluck('updated_at', 'id')->all();
}

test('未ログインで更新するとログイン画面へリダイレクトされ、何も保存されない', function () {
    createLocationToUpdate(User::factory()->create());
    $rows = locationRowsById();
    $updatedAts = storyUpdatedAtsOnLocationUpdate();

    $response = $this->put(LOCATION_UPDATE_PATH, ['name' => '湖畔の記録所', 'description' => '石造りの建物。']);

    $response->assertRedirect('/login');
    expect(locationRowsById())->toBe($rows);
    expect(storyUpdatedAtsOnLocationUpdate())->toBe($updatedAts);
});

test('名前と説明が更新され、同じ編集ページへリダイレクトされて、トーストが付く。公開 ID もほかの舞台も変わらない', function () {
    $user = User::factory()->create();
    $location = createLocationToUpdate($user);
    LocationFactory::new()->create(['story_id' => $location->story_id]);
    createLocationToUpdate($user, 'B3hNfJ6sUe1GdKw5QaMx0', 'm3GsLf9XeU7oDa5KiVh0C');
    $expected = locationRowsById();
    $expected[$location->id]['name'] = '湖畔の記録所';
    $expected[$location->id]['description'] = "一行目\n\n三行目";

    $response = $this->actingAs($user)->put(LOCATION_UPDATE_PATH, [
        'name' => '湖畔の記録所',
        'description' => "一行目\n\n三行目",
    ]);

    $response->assertRedirect(LOCATION_UPDATE_PATH.'/edit');
    $response->assertSessionHasNoErrors();
    $response->assertInertiaFlash('toast.type', 'success');
    $response->assertInertiaFlash('toast.message', '舞台を保存しました');
    expect(locationRowsById())->toBe($expected);
});

test('説明を空か空白だけにして保存すると null になる', function (string $blank) {
    $user = User::factory()->create();
    $location = createLocationToUpdate($user);

    $response = $this->actingAs($user)->put(LOCATION_UPDATE_PATH, ['name' => '前の名前', 'description' => $blank]);

    $response->assertRedirect(LOCATION_UPDATE_PATH.'/edit');
    $response->assertSessionHasNoErrors();
    expect(locationRowsById()[$location->id])->toMatchArray(['name' => '前の名前', 'description' => null]);
})->with('空になる説明');

test('更新では、名前と説明の前後の空白（半角・全角スペース・タブ・改行）は削られ、説明の途中の改行と空行は残る', function () {
    $user = User::factory()->create();
    $location = createLocationToUpdate($user);

    $response = $this->actingAs($user)->put(LOCATION_UPDATE_PATH, [
        'name' => "\n　 \t湖畔の 記録所\t 　\n",
        'description' => "\n　 \t一行目\n二行目\n\n四行目\t 　\n",
    ]);

    $response->assertRedirect(LOCATION_UPDATE_PATH.'/edit');
    $response->assertSessionHasNoErrors();
    expect(locationRowsById()[$location->id])->toMatchArray([
        'name' => '湖畔の 記録所',
        'description' => "一行目\n二行目\n\n四行目",
    ]);
});

test('名前 100 文字・説明 10,000 文字（全角）ちょうどまで、前後の空白を削った後で数えて更新できる', function (string $before, string $after) {
    $user = User::factory()->create();
    $location = createLocationToUpdate($user);
    $name = str_repeat('あ', 100);
    $description = str_repeat('い', 10000);

    $response = $this->actingAs($user)->put(LOCATION_UPDATE_PATH, [
        'name' => $before.$name.$after,
        'description' => $before.$description.$after,
    ]);

    $response->assertRedirect(LOCATION_UPDATE_PATH.'/edit');
    $response->assertSessionHasNoErrors();
    expect(locationRowsById()[$location->id])->toMatchArray(['name' => $name, 'description' => $description]);
})->with('上限ちょうどの前後に付ける空白');

test('更新の入力が決まりに合わなければエラーになり、舞台も作品の updated_at も変わらない', function (array $payload, array $errors) {
    $user = User::factory()->create();
    createLocationToUpdate($user);
    $rows = locationRowsById();
    $updatedAts = storyUpdatedAtsOnLocationUpdate();

    $response = $this->actingAs($user)->from(LOCATION_UPDATE_PATH.'/edit')->put(LOCATION_UPDATE_PATH, $payload);

    $response->assertRedirect(LOCATION_UPDATE_PATH.'/edit');
    $response->assertSessionHasErrors($errors);
    expect(locationRowsById())->toBe($rows);
    expect(storyUpdatedAtsOnLocationUpdate())->toBe($updatedAts);
})->with('エラーになる入力');

test('更新すると作品の updated_at が保存した時刻になり、作品一覧の先頭に出る', function (array $payload) {
    $user = User::factory()->create();
    $location = createLocationToUpdate($user);
    StoryFactory::new()->create(['user_id' => $user->id, 'updated_at' => Carbon::now()->subHour()]);
    // DB の timestamp は秒までしか持たない
    $before = Carbon::now()->startOfSecond();

    $this->actingAs($user)
        ->put(LOCATION_UPDATE_PATH, $payload)
        ->assertRedirect(LOCATION_UPDATE_PATH.'/edit')
        ->assertSessionHasNoErrors();

    $updatedAt = Carbon::parse(storyUpdatedAtsOnLocationUpdate()[$location->story_id], 'UTC');
    expect($updatedAt->betweenIncluded($before, Carbon::now()))->toBeTrue();

    $this->actingAs($user)->get('/stories')->assertInertia(fn (Assert $page) => $page
        ->component('Story/Index')
        ->has('stories', 2)
        ->where('stories.0.publicId', 'q7RkZ2mWc9TbX4LpVn8Ys')
    );
})->with([
    '内容を変えて更新する' => [['name' => '湖畔の記録所', 'description' => '石造りの建物。']],
    '内容を変えずに更新する' => [['name' => '前の名前', 'description' => '前の説明']],
]);

// ルートが無くても 404 になるので、404 を確かめるテストでは、同じ内容を持ち主が更新できることも確かめる
test('他人の作品の舞台を更新しようとすると 404 になり、舞台も作品の updated_at も変わらない', function () {
    $userA = User::factory()->create();
    $userB = User::factory()->create();
    createLocationToUpdate($userB);
    $rows = locationRowsById();
    $updatedAts = storyUpdatedAtsOnLocationUpdate();
    $payload = ['name' => '湖畔の記録所', 'description' => '石造りの建物。'];

    $this->actingAs($userA)->put(LOCATION_UPDATE_PATH, $payload)->assertNotFound();

    expect(locationRowsById())->toBe($rows);
    expect(storyUpdatedAtsOnLocationUpdate())->toBe($updatedAts);

    $this->actingAs($userB)->put(LOCATION_UPDATE_PATH, $payload)->assertRedirect(LOCATION_UPDATE_PATH.'/edit');
});

test('自分の作品の URL で、その作品のものでない舞台を更新しようとすると 404 になり、何も変わらない', function (bool $own) {
    $user = User::factory()->create();
    createLocationToUpdate($user);
    createLocationToUpdate($own ? $user : User::factory()->create(), 'B3hNfJ6sUe1GdKw5QaMx0', 'm3GsLf9XeU7oDa5KiVh0C');
    $rows = locationRowsById();
    $updatedAts = storyUpdatedAtsOnLocationUpdate();
    $payload = ['name' => '湖畔の記録所', 'description' => '石造りの建物。'];

    $this->actingAs($user)
        ->put('/stories/q7RkZ2mWc9TbX4LpVn8Ys/locations/m3GsLf9XeU7oDa5KiVh0C', $payload)
        ->assertNotFound();

    expect(locationRowsById())->toBe($rows);
    expect(storyUpdatedAtsOnLocationUpdate())->toBe($updatedAts);

    $this->actingAs($user)->put(LOCATION_UPDATE_PATH, $payload)->assertRedirect(LOCATION_UPDATE_PATH.'/edit');
})->with([
    '自分の別の作品の舞台' => [true],
    '他人の舞台' => [false],
]);

test('作品の公開 ID と一致しない値で更新しようとすると 404 になり、何も変わらない', function (?string $value) {
    $user = User::factory()->create();
    $location = createLocationToUpdate($user);
    $invalid = rawurlencode($value ?? (string) $location->story_id);
    $rows = locationRowsById();
    $updatedAts = storyUpdatedAtsOnLocationUpdate();
    $payload = ['name' => '湖畔の記録所', 'description' => '石造りの建物。'];

    $this->actingAs($user)
        ->put("/stories/{$invalid}/locations/H4kTz8NqYb2WvJ6cRx1Pd", $payload)
        ->assertNotFound();

    expect(locationRowsById())->toBe($rows);
    expect(storyUpdatedAtsOnLocationUpdate())->toBe($updatedAts);

    $this->actingAs($user)->put(LOCATION_UPDATE_PATH, $payload)->assertRedirect(LOCATION_UPDATE_PATH.'/edit');
})->with('作品の公開 ID と一致しない値');

test('舞台の公開 ID と一致しない値で更新しようとすると 404 になり、何も変わらない', function (?string $value) {
    $user = User::factory()->create();
    $location = createLocationToUpdate($user);
    $invalid = rawurlencode($value ?? (string) $location->id);
    $rows = locationRowsById();
    $updatedAts = storyUpdatedAtsOnLocationUpdate();
    $payload = ['name' => '湖畔の記録所', 'description' => '石造りの建物。'];

    $this->actingAs($user)
        ->put("/stories/q7RkZ2mWc9TbX4LpVn8Ys/locations/{$invalid}", $payload)
        ->assertNotFound();

    expect(locationRowsById())->toBe($rows);
    expect(storyUpdatedAtsOnLocationUpdate())->toBe($updatedAts);

    $this->actingAs($user)->put(LOCATION_UPDATE_PATH, $payload)->assertRedirect(LOCATION_UPDATE_PATH.'/edit');
})->with('舞台の公開 ID と一致しない値');
