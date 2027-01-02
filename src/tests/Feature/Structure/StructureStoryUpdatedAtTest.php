<?php

use Database\Factories\StoryFactory;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Feature\Structure\StructureScenario;

beforeEach(function () {
    $this->withoutVite();
});

test('成功すると作品の updated_at がその時刻になり、作品一覧の先頭に出る', function (string $action, array $payload) {
    $scenario = StructureScenario::create();
    StoryFactory::new()->create([
        'user_id' => $scenario->userA->id,
        'updated_at' => Carbon::now()->subHour(),
    ]);
    // DB の timestamp は秒までしか持たない
    $before = Carbon::now()->startOfSecond();

    $this->actingAs($scenario->userA);
    StructureScenario::send($this, $action, payload: $payload)
        ->assertRedirect(StructureScenario::structurePath())
        ->assertSessionHasNoErrors();

    $updatedAt = Carbon::parse(DB::table('stories')->where('id', $scenario->story->id)->value('updated_at'), 'UTC');
    expect($updatedAt->betweenIncluded($before, Carbon::now()))->toBeTrue();

    $this->get('/stories')->assertInertia(fn (Assert $page) => $page
        ->component('Story/Index')
        ->has('stories', 3)
        ->where('stories.0.publicId', StructureScenario::STORY_ID)
    );
})->with([
    'ラインを追加' => ['line', StructureScenario::INPUT],
    'シークエンスを追加' => ['sequence', StructureScenario::INPUT],
    'シーンを追加' => ['scene', StructureScenario::INPUT],
    'ラインの内容を変えて更新' => ['line.update', StructureScenario::INPUT],
    'シークエンスの内容を変えて更新' => ['sequence.update', StructureScenario::INPUT],
    'シーンの内容を変えて更新' => ['scene.update', StructureScenario::INPUT],
    'ラインの内容を変えずに更新' => ['line.update', ['summary' => '灯台の街に着く', 'detail' => '詳細']],
    'シークエンスの内容を変えずに更新' => ['sequence.update', ['summary' => '街の入口', 'detail' => '詳細']],
    'シーンの内容を変えずに更新' => ['scene.update', ['summary' => '最終列車を降りる', 'detail' => '詳細']],
    'ラインを削除' => ['line.destroy', []],
    'シークエンスを削除' => ['sequence.destroy', []],
    'シーンを削除' => ['scene.destroy', []],
    'ラインを別の位置へ動かす' => ['line.move', StructureScenario::MOVE_INPUTS['line']],
    'シークエンスを別の位置へ動かす' => ['sequence.move', StructureScenario::MOVE_INPUTS['sequence']],
    'シーンを別の位置へ動かす' => ['scene.move', StructureScenario::MOVE_INPUTS['scene']],
    'ラインを今と同じ位置へ動かす' => ['line.move', ['after' => StructureScenario::BRANCHED_LINE_ID]],
    'シークエンスを今と同じ位置へ動かす' => ['sequence.move', ['line' => StructureScenario::LINE_ID, 'after' => StructureScenario::EMPTY_SEQUENCE_ID]],
    'シーンを今と同じ位置へ動かす' => ['scene.move', ['sequence' => StructureScenario::SEQUENCE_ID, 'after' => StructureScenario::SECOND_SCENE_ID]],
]);
