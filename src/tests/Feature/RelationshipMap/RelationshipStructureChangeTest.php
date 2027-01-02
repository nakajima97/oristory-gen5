<?php

use Database\Factories\StoryFactory;
use Tests\Feature\RelationshipMap\RelationshipMapScenario as Map;
use Tests\Feature\RelationshipMap\RelationshipScenario as Scenario;
use Tests\Feature\Structure\StructureScenario;

beforeEach(function () {
    $this->withoutVite();
});

test('単位を削除すると、その単位と中の単位の関係の記録だけがすべて消え、図は残った記録で求め直される', function (string $unit, string $target, array $removed, array $shownByPosition) {
    $scenario = Scenario::create();
    $expected = Scenario::relationshipRowsWithout($removed);
    $this->actingAs($scenario->userA);

    StructureScenario::send($this, "{$unit}.destroy", target: $target)
        ->assertRedirect(StructureScenario::structurePath());

    expect(Scenario::relationshipRows())->toBe($expected);
    foreach ($shownByPosition as $position => $shown) {
        expect(Scenario::figure($this, $position)['shown'])->toBe($shown);
    }
})->with([
    'ライン' => ['line', Map::DEPARTURE, [
        Scenario::FOSTER_AT_DEPARTURE,
        Scenario::FRIENDSHIP_AT_DEPARTURE,
        Scenario::DEBT_AT_RUMOR,
        Scenario::WARINESS_AT_COMPANIONS,
        Scenario::LOYALTY_AT_MEET_DOG,
        Scenario::TRUST_AT_MEET_DOG,
        Scenario::LOYALTY_ENDS_AT_PART_DOG,
    ], [
        Map::BATTLE => ['桃太郎→鬼「討伐」太', '鬼→桃太郎「侮り」太'],
    ]],
    'シークエンス' => ['sequence', Map::DECISION, [Scenario::DEBT_AT_RUMOR], [
        Map::DEPARTURE => ['桃太郎→おじいさん「恩義」', 'おじいさん→桃太郎「育ての親」太'],
        Map::HOMECOMING => ['桃太郎→おじいさん「感謝」太', 'おじいさん→桃太郎「育ての親」'],
    ]],
    'シーン' => ['scene', Map::PART_DOG, [Scenario::LOYALTY_ENDS_AT_PART_DOG], [
        Map::DEPARTURE => ['桃太郎→犬「信頼」太', '犬→桃太郎「忠誠」太'],
        Map::BATTLE => ['桃太郎→犬「信頼」', '桃太郎→鬼「討伐」太', '鬼→桃太郎「侮り」太'],
    ]],
]);

test('構成がないときに物語の始まりに記録した関係は、後から追加したラインに引き継がれる', function () {
    $scenario = Scenario::create();
    $story = StoryFactory::new()->create(['user_id' => $scenario->userA->id])->public_id;
    $princess = 'G4zNc8VbMa1SdFg6HjKl3';
    $knight = 'H7xMb2NvCa5QwEr9TyUi1';
    Map::insertCharacter(Map::idOf('stories', $story), $princess, '姫');
    Map::insertCharacter(Map::idOf('stories', $story), $knight, '騎士');
    $this->actingAs($scenario->userA);

    Map::store($this, Map::payload(Map::START, characters: [$princess, $knight]), $story)
        ->assertRedirect(Map::mapPath(Map::START, $story));
    Scenario::store($this, Scenario::setting(Map::START, $knight, $princess, '忠誠'), $story)
        ->assertRedirect(Map::mapPath(Map::START, $story));
    expect(Scenario::figure($this, Map::START, $story)['shown'])->toBe(['騎士→姫「忠誠」太']);

    StructureScenario::send($this, 'line', story: $story, payload: ['summary' => '城を出る', 'detail' => ''])
        ->assertRedirect(StructureScenario::structurePath($story));
    $line = StructureScenario::latestRow('line')['public_id'];

    expect(Map::props($this, $line, $story)['startRelationshipChangeCount'])->toBe(1);
    expect(Scenario::figure($this, $line, $story))->toBe([
        'shown' => ['騎士→姫「忠誠」'],
        'hidden' => 0,
        'ended' => [],
        'changes' => [],
    ]);
});
