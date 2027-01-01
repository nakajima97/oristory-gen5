<?php

use Database\Factories\StoryFactory;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Feature\Reference\ReferenceScenario;

beforeEach(function () {
    $this->withoutVite();
});

test('成功すると作品の updated_at がその時刻になり、作品一覧の先頭に出る', function (string $action, array $payload) {
    $scenario = ReferenceScenario::create();
    StoryFactory::new()->create([
        'user_id' => $scenario->userA->id,
        'updated_at' => Carbon::now()->subHour(),
    ]);
    // DB の timestamp は秒までしか持たない
    $before = Carbon::now()->startOfSecond();

    $this->actingAs($scenario->userA);
    ReferenceScenario::send($this, $action, payload: $payload)
        ->assertRedirect(ReferenceScenario::listPath())
        ->assertSessionHasNoErrors();

    $updatedAt = Carbon::parse(DB::table('stories')->where('id', $scenario->story->id)->value('updated_at'), 'UTC');
    expect($updatedAt->betweenIncluded($before, Carbon::now()))->toBeTrue();

    $this->get('/stories')->assertInertia(fn (Assert $page) => $page
        ->component('Story/Index')
        ->has('stories', 3)
        ->where('stories.0.publicId', ReferenceScenario::STORY_ID)
    );
})->with([
    '追加' => ['store', ['title' => '古い塔の写真集', 'author' => '', 'source' => '', 'memo' => '']],
    '内容を変えて更新' => ['update', ['title' => '古い塔の写真集', 'author' => '', 'source' => '', 'memo' => '']],
    '内容を変えずに更新' => ['update', ReferenceScenario::SAVED],
    '削除' => ['destroy', []],
]);
