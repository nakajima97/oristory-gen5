<?php

use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Tests\Feature\RelationshipMap\RelationshipMapScenario as Scenario;

test('別の作品の人物や単位を指す記録は、DB に直接入れようとしても外部キー制約のエラーになる', function (string $column, string $table, string $publicId) {
    $scenario = Scenario::create();
    $before = Scenario::changeRows();
    $row = [
        'public_id' => 'P0aAaAaAaAaAaAaAaAaAa',
        'story_id' => $scenario->story->id,
        'character_id' => Scenario::idOf('characters', Scenario::GRANDFATHER),
        'type' => 'entrance',
        $column => Scenario::idOf($table, $publicId),
    ];

    expect(fn () => Scenario::insertChangeRow($row))->toThrow(QueryException::class, 'foreign key constraint fails');

    expect(Scenario::changeRows())->toBe($before);
})->with([
    '人物' => ['character_id', 'characters', Scenario::OTHER_STORY_CHARACTER_ID],
    'ライン' => ['line_id', 'lines', Scenario::OTHER_STORY_LINE_ID],
    'シークエンス' => ['sequence_id', 'sequences', Scenario::OTHER_STORY_SEQUENCE_ID],
    'シーン' => ['scene_id', 'scenes', Scenario::OTHER_STORY_SCENE_ID],
]);

test('人物を削除すると、その人物の記録だけが消える', function () {
    Scenario::create();
    $expected = Scenario::changeRowsWithout([
        Scenario::DOG_ENTERS_COMPANIONS,
        Scenario::DOG_ENTERS_MEET_DOG,
        Scenario::DOG_EXITS_PART_DOG,
        Scenario::DOG_EXITS_HOMECOMING,
    ]);

    DB::table('characters')->where('public_id', Scenario::DOG)->delete();

    expect(Scenario::changeRows())->toBe($expected);
});

test('作品を削除すると、その作品の記録だけが消える', function () {
    $scenario = Scenario::create();

    DB::table('stories')->where('id', $scenario->story->id)->delete();

    expect(array_column(Scenario::changeRows(), 'public_id'))
        ->toBe([Scenario::OTHER_STORY_CHANGE_ID, Scenario::CHANGE_ID_OF_B]);
});
