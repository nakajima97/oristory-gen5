<?php

use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Tests\Feature\RelationshipMap\RelationshipMapScenario as Map;
use Tests\Feature\RelationshipMap\RelationshipScenario as Scenario;

test('別の作品の人物や単位を指す関係の記録は、DB に直接入れようとしても外部キー制約のエラーになる', function (string $column, string $table, string $publicId) {
    $scenario = Scenario::create();
    $before = Scenario::relationshipRows();
    $row = [
        'public_id' => 'R0aAaAaAaAaAaAaAaAaAa',
        'story_id' => $scenario->story->id,
        'source_character_id' => Map::idOf('characters', Map::GRANDFATHER),
        'target_character_id' => Map::idOf('characters', Map::OGRE),
        'label' => '因縁',
        $column => Map::idOf($table, $publicId),
    ];

    expect(fn () => Scenario::insertRelationshipRow($row))->toThrow(QueryException::class, 'foreign key constraint fails');

    expect(Scenario::relationshipRows())->toBe($before);
})->with([
    '関係元' => ['source_character_id', 'characters', Map::OTHER_STORY_CHARACTER_ID],
    '関係先' => ['target_character_id', 'characters', Map::OTHER_STORY_CHARACTER_ID],
    'ライン' => ['line_id', 'lines', Map::OTHER_STORY_LINE_ID],
    'シークエンス' => ['sequence_id', 'sequences', Map::OTHER_STORY_SEQUENCE_ID],
    'シーン' => ['scene_id', 'scenes', Map::OTHER_STORY_SCENE_ID],
]);

test('人物を削除すると、その人物が関係元か関係先の記録だけが消える', function () {
    Scenario::create();
    $expected = Scenario::relationshipRowsWithout([
        Scenario::FRIENDSHIP_AT_DEPARTURE,
        Scenario::WARINESS_AT_COMPANIONS,
        Scenario::LOYALTY_AT_MEET_DOG,
        Scenario::TRUST_AT_MEET_DOG,
        Scenario::LOYALTY_ENDS_AT_PART_DOG,
        Scenario::LOYALTY_ENDS_AT_BATTLE,
    ]);

    DB::table('characters')->where('public_id', Map::DOG)->delete();

    expect(Scenario::relationshipRows())->toBe($expected);
});

test('作品を削除すると、その作品の関係の記録だけが消える', function () {
    $scenario = Scenario::create();

    DB::table('stories')->where('id', $scenario->story->id)->delete();

    expect(array_column(Scenario::relationshipRows(), 'public_id'))
        ->toBe([Scenario::OTHER_STORY_RELATIONSHIP_ID, Scenario::RELATIONSHIP_ID_OF_B]);
});
