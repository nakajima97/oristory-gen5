<?php

use Database\Factories\StoryFactory;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Feature\RelationshipMap\RelationshipMapScenario as Map;
use Tests\Feature\RelationshipMap\RelationshipScenario as Scenario;

beforeEach(function () {
    $this->withoutVite();
});

test('関係を記録するか記録を消すと、作品の updated_at がその時刻になり、作品一覧の先頭に出る', function (?array $payload) {
    $scenario = Scenario::create();
    StoryFactory::new()->create([
        'user_id' => $scenario->userA->id,
        'updated_at' => Carbon::now()->subHour(),
    ]);
    // DB の timestamp は秒までしか持たない
    $before = Carbon::now()->startOfSecond();

    $this->actingAs($scenario->userA);
    $response = $payload === null ? Scenario::destroy($this) : Scenario::store($this, $payload);
    $response->assertRedirect(Map::mapPath($payload['position'] ?? Map::BATTLE));
    $response->assertSessionHasNoErrors();

    $updatedAt = Carbon::parse(DB::table('stories')->where('id', $scenario->story->id)->value('updated_at'), 'UTC');
    expect($updatedAt->betweenIncluded($before, Carbon::now()))->toBeTrue();

    $this->get('/stories')->assertInertia(fn (Assert $page) => $page
        ->component('Story/Index')
        ->has('stories', 3)
        ->where('stories.0.publicId', Map::STORY_ID)
    );
})->with([
    '新しい記録が付いた' => [Scenario::setting()],
    '違う内容の記録が消えただけ' => [Scenario::ending(Map::BATTLE, Map::MOMOTARO, Map::OGRE)],
    '記録が何も変わらなかった' => [Scenario::setting(Map::BATTLE, Map::MOMOTARO, Map::OGRE, '討伐')],
    '記録を消した' => [null],
]);
