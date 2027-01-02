<?php

use Tests\Feature\RelationshipMap\RelationshipMapScenario as Scenario;

beforeEach(function () {
    $this->withoutVite();
});

test('その記録だけが消え、記録のあった位置の相関図へリダイレクトされて、トーストが付く', function (string $change, string $position) {
    $scenario = Scenario::create();
    $expected = Scenario::changeRowsWithout([$change]);

    $this->actingAs($scenario->userA);
    $response = Scenario::destroy($this, $change);

    $response->assertRedirect(Scenario::mapPath($position));
    $response->assertInertiaFlash('toast.type', 'success');
    $response->assertInertiaFlash('toast.message', '記録を消しました');
    expect(Scenario::changeRows())->toBe($expected);
})->with([
    '物語の始まりの記録' => [Scenario::MOMOTARO_AT_START, Scenario::START],
    'ラインの記録' => [Scenario::OGRE_ENTERS_BATTLE, Scenario::BATTLE],
    'シークエンスの記録' => [Scenario::DOG_ENTERS_COMPANIONS, Scenario::COMPANIONS],
    'シーンの記録' => [Scenario::DOG_EXITS_PART_DOG, Scenario::PART_DOG],
]);
