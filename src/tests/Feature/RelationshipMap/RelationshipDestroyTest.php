<?php

use Tests\Feature\RelationshipMap\RelationshipMapScenario as Map;
use Tests\Feature\RelationshipMap\RelationshipScenario as Scenario;

beforeEach(function () {
    $this->withoutVite();
});

test('その関係の記録だけが消え、記録のあった位置の相関図へリダイレクトされて、トーストが付く', function (string $change, string $position) {
    $scenario = Scenario::create();
    $expected = Scenario::relationshipRowsWithout([$change]);
    $presenceChanges = Map::changeRows();

    $this->actingAs($scenario->userA);
    $response = Scenario::destroy($this, $change);

    $response->assertRedirect(Map::mapPath($position));
    $response->assertInertiaFlash('toast.type', 'success');
    $response->assertInertiaFlash('toast.message', '記録を消しました');
    expect(Scenario::relationshipRows())->toBe($expected);
    expect(Map::changeRows())->toBe($presenceChanges);
})->with([
    '物語の始まりの記録' => [Scenario::DEBT_AT_START, Map::START],
    'ラインの記録' => [Scenario::CONQUEST_AT_BATTLE, Map::BATTLE],
    'シークエンスの記録' => [Scenario::WARINESS_AT_COMPANIONS, Map::COMPANIONS],
    'シーンの、終わりの記録' => [Scenario::LOYALTY_ENDS_AT_PART_DOG, Map::PART_DOG],
]);
