<?php

use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Tests\Feature\Structure\StructureScenario;
use Tests\TestCase;

beforeEach(function () {
    $this->withoutVite();
});

/**
 * ルートが無くても 404 になるので、正しい値なら成功することも確かめる
 *
 * @param  array<string, mixed>  $payload
 */
function expectStructureMoveNotFound(TestCase $test, string $unit, array $payload): void
{
    // この前に成功した操作があると updated_at が今の時刻になっていて、変わっても気づけない
    DB::table('stories')->update(['updated_at' => Carbon::now()->subDay()]);
    $before = StructureScenario::snapshot();

    StructureScenario::send($test, "{$unit}.move", payload: $payload)->assertNotFound();

    expect(StructureScenario::snapshot())->toBe($before);

    StructureScenario::send($test, "{$unit}.move")
        ->assertRedirect(StructureScenario::structurePath())
        ->assertSessionHasNoErrors();
}

test('動かす先の親が、その作品のその種類の単位でなければ 404 になり、何も変わらない', function (string $unit, string $key, string $parent) {
    $scenario = StructureScenario::create();
    $this->actingAs($scenario->userA);

    expectStructureMoveNotFound($this, $unit, [...StructureScenario::MOVE_INPUTS[$unit], $key => $parent]);
})->with([
    'line が他人の作品のライン' => ['sequence', 'line', StructureScenario::LINE_ID_OF_B],
    'line が自分の別の作品のライン' => ['sequence', 'line', StructureScenario::OTHER_STORY_LINE_ID],
    'line が存在しない公開 ID' => ['sequence', 'line', 'Zz0Yy1Xx2Ww3Vv4Uu5Tt6'],
    'line が日本語を含む、存在しない値' => ['sequence', 'line', 'L6RzN1sLb5YwK8vMd3Xqあ'],
    'line がシークエンス' => ['sequence', 'line', StructureScenario::EMPTY_SEQUENCE_ID],
    'line がシーン' => ['sequence', 'line', StructureScenario::SCENE_ID],
    'sequence が他人の作品のシークエンス' => ['scene', 'sequence', StructureScenario::SEQUENCE_ID_OF_B],
    'sequence が自分の別の作品のシークエンス' => ['scene', 'sequence', StructureScenario::OTHER_STORY_SEQUENCE_ID],
    'sequence が存在しない公開 ID' => ['scene', 'sequence', 'Zz0Yy1Xx2Ww3Vv4Uu5Tt6'],
    'sequence が日本語を含む、存在しない値' => ['scene', 'sequence', 'Q9LoKs2FpN7dTq6Mw4Bzあ'],
    'sequence がライン' => ['scene', 'sequence', StructureScenario::LINE_ID],
    'sequence がシーン' => ['scene', 'sequence', StructureScenario::SECOND_SCENE_ID],
]);

test('after が、動かす先の親の中にある、ほかの単位でなければ 404 になり、何も変わらない', function (string $unit, array $payload) {
    $scenario = StructureScenario::create();
    $this->actingAs($scenario->userA);

    expectStructureMoveNotFound($this, $unit, $payload);
})->with([
    'ラインの after が、動かすライン自身' => ['line', ['after' => StructureScenario::LINE_ID]],
    'ラインの after が、他人の作品のライン' => ['line', ['after' => StructureScenario::LINE_ID_OF_B]],
    'ラインの after が、自分の別の作品のライン' => ['line', ['after' => StructureScenario::OTHER_STORY_LINE_ID]],
    'ラインの after が、シークエンス' => ['line', ['after' => StructureScenario::ARCHIVE_SEQUENCE_ID]],
    'ラインの after が、存在しない公開 ID' => ['line', ['after' => 'Zz0Yy1Xx2Ww3Vv4Uu5Tt6']],
    'ラインの after が、日本語を含む値' => ['line', ['after' => 'L6RzN1sLb5YwK8vMd3Xqあ']],
    'シークエンスの after が、動かすシークエンス自身（今と同じライン）' => ['sequence', ['line' => StructureScenario::LINE_ID, 'after' => StructureScenario::SEQUENCE_ID]],
    'シークエンスの after が、動かすシークエンス自身（別のライン）' => ['sequence', ['line' => StructureScenario::BRANCHED_LINE_ID, 'after' => StructureScenario::SEQUENCE_ID]],
    'シークエンスの after が、動かす先でないラインのシークエンス' => ['sequence', ['line' => StructureScenario::BRANCHED_LINE_ID, 'after' => StructureScenario::EMPTY_SEQUENCE_ID]],
    'シークエンスの after が、動かす先のラインが空なのに、別のラインのシークエンス' => ['sequence', ['line' => StructureScenario::EMPTY_LINE_ID, 'after' => StructureScenario::VOYAGE_SEQUENCE_ID]],
    'シークエンスの after が、他人の作品のシークエンス' => ['sequence', ['line' => StructureScenario::BRANCHED_LINE_ID, 'after' => StructureScenario::SEQUENCE_ID_OF_B]],
    'シークエンスの after が、自分の別の作品のシークエンス' => ['sequence', ['line' => StructureScenario::BRANCHED_LINE_ID, 'after' => StructureScenario::OTHER_STORY_SEQUENCE_ID]],
    'シークエンスの after が、動かす先のライン' => ['sequence', ['line' => StructureScenario::BRANCHED_LINE_ID, 'after' => StructureScenario::BRANCHED_LINE_ID]],
    'シークエンスの after が、存在しない公開 ID' => ['sequence', ['line' => StructureScenario::BRANCHED_LINE_ID, 'after' => 'Zz0Yy1Xx2Ww3Vv4Uu5Tt6']],
    'シークエンスの after が、日本語を含む値' => ['sequence', ['line' => StructureScenario::BRANCHED_LINE_ID, 'after' => 'Q6uZn9CwTe4XrMa7JgSdあ']],
    'シーンの after が、動かすシーン自身（今と同じシークエンス）' => ['scene', ['sequence' => StructureScenario::SEQUENCE_ID, 'after' => StructureScenario::SCENE_ID]],
    'シーンの after が、動かすシーン自身（別のシークエンス）' => ['scene', ['sequence' => StructureScenario::KEEPER_SEQUENCE_ID, 'after' => StructureScenario::SCENE_ID]],
    'シーンの after が、動かす先でないシークエンスのシーン' => ['scene', ['sequence' => StructureScenario::KEEPER_SEQUENCE_ID, 'after' => StructureScenario::DIARY_SCENE_ID]],
    'シーンの after が、動かす先のシークエンスが空なのに、別のシークエンスのシーン' => ['scene', ['sequence' => StructureScenario::VOYAGE_SEQUENCE_ID, 'after' => StructureScenario::SECOND_SCENE_ID]],
    'シーンの after が、他人の作品のシーン' => ['scene', ['sequence' => StructureScenario::KEEPER_SEQUENCE_ID, 'after' => StructureScenario::SCENE_ID_OF_B]],
    'シーンの after が、自分の別の作品のシーン' => ['scene', ['sequence' => StructureScenario::KEEPER_SEQUENCE_ID, 'after' => StructureScenario::OTHER_STORY_SCENE_ID]],
    'シーンの after が、動かす先のシークエンス' => ['scene', ['sequence' => StructureScenario::KEEPER_SEQUENCE_ID, 'after' => StructureScenario::KEEPER_SEQUENCE_ID]],
    'シーンの after が、存在しない公開 ID' => ['scene', ['sequence' => StructureScenario::KEEPER_SEQUENCE_ID, 'after' => 'Zz0Yy1Xx2Ww3Vv4Uu5Tt6']],
    'シーンの after が、日本語を含む値' => ['scene', ['sequence' => StructureScenario::KEEPER_SEQUENCE_ID, 'after' => 'S9jRz4MmSc2XgWd6PyVfあ']],
]);

test('画面を開いた後に、after の単位が削除されていたら 404 になり、何も変わらない', function (string $unit, string $deleted, array $payload) {
    $scenario = StructureScenario::create();
    $this->actingAs($scenario->userA);
    StructureScenario::send($this, 'show')->assertOk();
    StructureScenario::send($this, "{$unit}.destroy", target: $deleted)->assertRedirect(StructureScenario::structurePath());

    expectStructureMoveNotFound($this, $unit, $payload);
})->with([
    'ライン' => ['line', StructureScenario::BRANCHED_LINE_ID, ['after' => StructureScenario::BRANCHED_LINE_ID]],
    'シークエンス' => ['sequence', StructureScenario::VOYAGE_SEQUENCE_ID, ['line' => StructureScenario::BRANCHED_LINE_ID, 'after' => StructureScenario::VOYAGE_SEQUENCE_ID]],
    'シーン' => ['scene', StructureScenario::REUNION_SCENE_ID, ['sequence' => StructureScenario::KEEPER_SEQUENCE_ID, 'after' => StructureScenario::REUNION_SCENE_ID]],
]);

test('画面を開いた後に、after の単位が別の親へ移されていたら 404 になり、何も変わらない', function (string $unit, string $moved, array $movedTo, array $payload) {
    $scenario = StructureScenario::create();
    $this->actingAs($scenario->userA);
    StructureScenario::send($this, 'show')->assertOk();
    StructureScenario::send($this, "{$unit}.move", target: $moved, payload: $movedTo)->assertRedirect(StructureScenario::structurePath());

    expectStructureMoveNotFound($this, $unit, $payload);
})->with([
    'シークエンス' => [
        'sequence',
        StructureScenario::VOYAGE_SEQUENCE_ID,
        ['line' => StructureScenario::EMPTY_LINE_ID, 'after' => null],
        ['line' => StructureScenario::BRANCHED_LINE_ID, 'after' => StructureScenario::VOYAGE_SEQUENCE_ID],
    ],
    'シーン' => [
        'scene',
        StructureScenario::REUNION_SCENE_ID,
        ['sequence' => StructureScenario::VOYAGE_SEQUENCE_ID, 'after' => null],
        ['sequence' => StructureScenario::KEEPER_SEQUENCE_ID, 'after' => StructureScenario::REUNION_SCENE_ID],
    ],
]);

test('送る値のキーが無い・文字列でない・親が空なら、その項目だけの入力エラーになり、何も変わらない', function (string $unit, string $key, array $invalid) {
    $scenario = StructureScenario::create();
    $before = StructureScenario::snapshot();
    $payload = StructureScenario::MOVE_INPUTS[$unit];
    unset($payload[$key]);

    $this->actingAs($scenario->userA);
    StructureScenario::send($this, "{$unit}.move", payload: [...$payload, ...$invalid])
        ->assertRedirect(StructureScenario::structurePath())
        ->assertSessionHasErrors([$key]);

    expect(session('errors')->keys())->toBe([$key]);
    expect(StructureScenario::snapshot())->toBe($before);
})->with([
    'ラインの after が無い' => ['line', 'after', []],
    'ラインの after が配列' => ['line', 'after', ['after' => [StructureScenario::EMPTY_LINE_ID]]],
    'ラインの after が数値' => ['line', 'after', ['after' => 1]],
    'シークエンスの after が無い' => ['sequence', 'after', []],
    'シークエンスの after が配列' => ['sequence', 'after', ['after' => [StructureScenario::EMPTY_SEQUENCE_ID]]],
    'シークエンスの after が数値' => ['sequence', 'after', ['after' => 1]],
    'シークエンスの line が無い' => ['sequence', 'line', []],
    'シークエンスの line が配列' => ['sequence', 'line', ['line' => [StructureScenario::EMPTY_LINE_ID]]],
    'シークエンスの line が数値' => ['sequence', 'line', ['line' => 1]],
    'シークエンスの line が空文字列' => ['sequence', 'line', ['line' => '']],
    'シークエンスの line が null' => ['sequence', 'line', ['line' => null]],
    'シーンの after が無い' => ['scene', 'after', []],
    'シーンの after が配列' => ['scene', 'after', ['after' => [StructureScenario::SCENE_ID]]],
    'シーンの after が数値' => ['scene', 'after', ['after' => 1]],
    'シーンの sequence が無い' => ['scene', 'sequence', []],
    'シーンの sequence が配列' => ['scene', 'sequence', ['sequence' => [StructureScenario::EMPTY_SEQUENCE_ID]]],
    'シーンの sequence が数値' => ['scene', 'sequence', ['sequence' => 1]],
    'シーンの sequence が空文字列' => ['scene', 'sequence', ['sequence' => '']],
    'シーンの sequence が null' => ['scene', 'sequence', ['sequence' => null]],
]);
