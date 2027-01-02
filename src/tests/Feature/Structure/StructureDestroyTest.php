<?php

use Database\Factories\StoryFactory;
use Illuminate\Support\Facades\DB;
use Tests\Feature\Structure\StructureScenario;

beforeEach(function () {
    $this->withoutVite();
});

/**
 * @param  list<string>  $removed  消えるはずの単位の公開 ID
 * @return array<string, list<array<string, mixed>>>
 */
function structureRowsWithout(array $removed): array
{
    $snapshot = StructureScenario::snapshot();
    unset($snapshot['stories']);

    return array_map(
        fn (array $rows): array => array_values(array_filter(
            $rows,
            fn (array $row): bool => ! in_array($row['public_id'], $removed, true),
        )),
        $snapshot,
    );
}

test('その単位と中の単位だけが消え、残りは並び順も変わらず、構成へリダイレクトされて、トーストが付く', function (string $unit, string $message, array $removed) {
    $scenario = StructureScenario::create();
    $expected = structureRowsWithout($removed);

    $this->actingAs($scenario->userA);
    $response = StructureScenario::send($this, "{$unit}.destroy");

    $response->assertRedirect(StructureScenario::structurePath());
    $response->assertSessionHasNoErrors();
    $response->assertInertiaFlash('toast.type', 'success');
    $response->assertInertiaFlash('toast.message', $message);
    expect(structureRowsWithout([]))->toBe($expected);
})->with([
    'ライン' => ['line', 'ラインを削除しました', [
        StructureScenario::LINE_ID,
        StructureScenario::SEQUENCE_ID,
        StructureScenario::EMPTY_SEQUENCE_ID,
        StructureScenario::SCENE_ID,
        StructureScenario::SECOND_SCENE_ID,
    ]],
    'シークエンス' => ['sequence', 'シークエンスを削除しました', [
        StructureScenario::SEQUENCE_ID,
        StructureScenario::SCENE_ID,
        StructureScenario::SECOND_SCENE_ID,
    ]],
    'シーン' => ['scene', 'シーンを削除しました', [StructureScenario::SCENE_ID]],
]);

test('中の単位が画面を開いた後に増えていても、削除の時点で中にあるものがすべて消える', function (string $unit, array $removed) {
    $scenario = StructureScenario::create();
    $expected = structureRowsWithout($removed);
    $storyId = $scenario->story->id;

    $this->actingAs($scenario->userA);
    StructureScenario::send($this, 'show')->assertOk();

    $sequenceId = $unit === 'line'
        ? StructureScenario::insertSequence(
            $storyId,
            StructureScenario::idOf('lines', StructureScenario::LINE_ID),
            'w5XaBq7RtYk2CnMe9JfSu',
            '後から増えたシークエンス',
            30,
        )
        : StructureScenario::idOf('sequences', StructureScenario::SEQUENCE_ID);
    StructureScenario::insertScene($storyId, $sequenceId, 'x6YbCr8SuZl3DoNf0KgTv', '後から増えたシーン', 30);

    StructureScenario::send($this, "{$unit}.destroy")->assertRedirect(StructureScenario::structurePath());

    expect(structureRowsWithout([]))->toBe($expected);
})->with([
    'ライン' => ['line', [
        StructureScenario::LINE_ID,
        StructureScenario::SEQUENCE_ID,
        StructureScenario::EMPTY_SEQUENCE_ID,
        StructureScenario::SCENE_ID,
        StructureScenario::SECOND_SCENE_ID,
    ]],
    'シークエンス' => ['sequence', [
        StructureScenario::SEQUENCE_ID,
        StructureScenario::SCENE_ID,
        StructureScenario::SECOND_SCENE_ID,
    ]],
]);

test('途中の単位を削除した後に追加した単位は、その親の中の最後に並ぶ', function (string $unit, ?string $parent) {
    $scenario = StructureScenario::create();
    $story = $unit === 'line'
        ? StoryFactory::new()->create(['user_id' => $scenario->userA->id])->public_id
        : StructureScenario::STORY_ID;
    $this->actingAs($scenario->userA);

    $add = function (string $summary) use ($unit, $parent, $story): string {
        StructureScenario::send($this, $unit, story: $story, parent: $parent, payload: ['summary' => $summary, 'detail' => ''])
            ->assertRedirect(StructureScenario::structurePath($story))
            ->assertSessionHasNoErrors();

        return StructureScenario::latestRow($unit)['public_id'];
    };

    $add('1 つ目');
    $middle = $add('2 つ目');
    $add('3 つ目');
    StructureScenario::send($this, "{$unit}.destroy", story: $story, target: $middle)
        ->assertRedirect(StructureScenario::structurePath($story));
    $add('4 つ目');

    $summaries = DB::table(StructureScenario::TABLES[$unit])
        ->whereIn('summary', ['1 つ目', '2 つ目', '3 つ目', '4 つ目'])
        ->orderBy('sort_order')
        // 番号が重なったら、後から追加したものを前にして、重なりに気づけるようにする
        ->orderByDesc('id')
        ->pluck('summary')
        ->all();
    expect($summaries)->toBe(['1 つ目', '3 つ目', '4 つ目']);
})->with([
    'ライン' => ['line', null],
    'シークエンス' => ['sequence', StructureScenario::EMPTY_LINE_ID],
    'シーン' => ['scene', StructureScenario::EMPTY_SEQUENCE_ID],
]);
