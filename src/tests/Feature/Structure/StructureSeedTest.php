<?php

use Database\Seeders\DatabaseSeeder;
use Illuminate\Support\Facades\DB;
use Tests\Feature\Structure\StructureScenario;

test('seed を流すと、テーマのある 4 作品にラインが 3 本ずつ（シーンが 2 つと 1 つのシークエンス 2 つ、シーンの無いシークエンス 1 つ、空）でき、残り 1 作品には構成が無い', function () {
    $this->seed(DatabaseSeeder::class);

    $this->assertDatabaseCount('stories', 5);
    $this->assertDatabaseCount('themes', 4);

    $storyIdsWithTheme = DB::table('themes')->pluck('story_id')->all();
    $tree = StructureScenario::tree();

    foreach (DB::table('stories')->get() as $story) {
        $lines = $tree[$story->public_id];

        if (! in_array($story->id, $storyIdsWithTheme, true)) {
            expect($lines)->toBe([]);

            continue;
        }

        $sceneCounts = array_map(
            fn (array $line): array => array_map(fn (array $sequence): int => count($sequence['scenes']), $line['sequences']),
            $lines,
        );
        expect($sceneCounts)->toBe([[2, 1], [0], []]);

        expect((string) $lines[0]['detail'])->not->toBe('');
        expect((string) $lines[1]['detail'])->not->toBe('');
        expect($lines[2]['detail'])->toBeNull();
    }
});
