<?php

use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;
use Tests\Feature\Structure\StructureScenario;

test('別の作品のラインを親にしたシークエンスは、DB に直接入れようとしても外部キー制約のエラーになる', function () {
    $scenario = StructureScenario::create();
    $before = StructureScenario::snapshot();
    $lineId = StructureScenario::idOf('lines', StructureScenario::OTHER_STORY_LINE_ID);

    expect(fn () => StructureScenario::insertSequence($scenario->story->id, $lineId, 'w5XaBq7RtYk2CnMe9JfSu', '別の作品のラインの中', 2))
        ->toThrow(QueryException::class, 'foreign key constraint fails');

    expect(StructureScenario::snapshot())->toBe($before);
});

test('別の作品のシークエンスを親にしたシーンは、DB に直接入れようとしても外部キー制約のエラーになる', function () {
    $scenario = StructureScenario::create();
    $before = StructureScenario::snapshot();
    $sequenceId = StructureScenario::idOf('sequences', StructureScenario::OTHER_STORY_SEQUENCE_ID);

    expect(fn () => StructureScenario::insertScene($scenario->story->id, $sequenceId, 'w5XaBq7RtYk2CnMe9JfSu', '別の作品のシークエンスの中', 2))
        ->toThrow(QueryException::class, 'foreign key constraint fails');

    expect(StructureScenario::snapshot())->toBe($before);
});

test('作品を削除すると、その作品のライン・シークエンス・シーンもすべて消え、ほかの作品の構成は変わらない', function () {
    $scenario = StructureScenario::create();
    $expected = StructureScenario::tree();
    unset($expected[StructureScenario::STORY_ID]);

    DB::table('stories')->where('id', $scenario->story->id)->delete();

    expect(StructureScenario::tree())->toBe($expected);
    foreach (StructureScenario::TABLES as $table) {
        $this->assertDatabaseMissing($table, ['story_id' => $scenario->story->id]);
    }
});
