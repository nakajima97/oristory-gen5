<?php

use Tests\Feature\Structure\StructureScenario;

beforeEach(function () {
    $this->withoutVite();
});

/**
 * 指した単位の概要と詳細だけを変えた後の、あるべき行。更新した単位と作品の updated_at は、ここでは比べない
 *
 * @param  array<string, list<array<string, mixed>>>  $snapshot
 * @param  array<string, mixed>  $changes
 * @return array<string, list<array<string, mixed>>>
 */
function structureRowsWithUpdated(array $snapshot, string $unit, array $changes = []): array
{
    unset($snapshot['stories']);

    foreach ($snapshot[StructureScenario::TABLES[$unit]] as &$row) {
        if ($row['public_id'] === StructureScenario::TARGET_IDS[$unit]) {
            $row = [...$row, ...$changes];
            unset($row['updated_at']);
        }
    }

    return $snapshot;
}

test('その単位の概要と詳細だけが更新され、構成へリダイレクトされて、トーストが付く', function (string $unit, string $message) {
    $scenario = StructureScenario::create();
    $input = ['summary' => '霧の夜', 'detail' => "一行目\n二行目"];
    $expected = structureRowsWithUpdated(StructureScenario::snapshot(), $unit, $input);

    $this->actingAs($scenario->userA);
    $response = StructureScenario::send($this, "{$unit}.update", payload: $input);

    $response->assertRedirect(StructureScenario::structurePath());
    $response->assertSessionHasNoErrors();
    $response->assertInertiaFlash('toast.type', 'success');
    $response->assertInertiaFlash('toast.message', $message);
    expect(structureRowsWithUpdated(StructureScenario::snapshot(), $unit))->toBe($expected);
})->with([
    'ライン' => ['line', 'ラインを保存しました'],
    'シークエンス' => ['sequence', 'シークエンスを保存しました'],
    'シーン' => ['scene', 'シーンを保存しました'],
]);

test('詳細を空にして保存すると null になる', function (string $unit) {
    $scenario = StructureScenario::create();
    $input = ['summary' => '霧の夜', 'detail' => ''];
    $expected = structureRowsWithUpdated(StructureScenario::snapshot(), $unit, [...$input, 'detail' => null]);

    $this->actingAs($scenario->userA);
    StructureScenario::send($this, "{$unit}.update", payload: $input)
        ->assertRedirect(StructureScenario::structurePath())
        ->assertSessionHasNoErrors();

    expect(structureRowsWithUpdated(StructureScenario::snapshot(), $unit))->toBe($expected);
})->with([
    'ライン' => ['line'],
    'シークエンス' => ['sequence'],
    'シーン' => ['scene'],
]);
