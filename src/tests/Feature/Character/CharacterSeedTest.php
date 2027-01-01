<?php

use Database\Seeders\DatabaseSeeder;
use Illuminate\Support\Facades\DB;
use Tests\Feature\Character\CharacterScenario;

test('seed を流すと、作品 5 件のうちテーマのある 4 件に登場人物が 3 人ずつ（10 項目すべてありが 2 人、名前だけが 1 人）でき、残り 1 件の作品には登場人物がいない', function () {
    $this->seed(DatabaseSeeder::class);

    $this->assertDatabaseCount('stories', 5);
    $this->assertDatabaseCount('themes', 4);
    $this->assertDatabaseCount('characters', 12);

    foreach (DB::table('themes')->pluck('story_id') as $storyId) {
        $characters = DB::table('characters')
            ->where('story_id', $storyId)
            ->get(array_values(CharacterScenario::COLUMNS))
            ->map(fn (stdClass $row): array => array_keys(array_filter((array) $row)))
            ->sortBy(fn (array $filled): int => count($filled))
            ->values()
            ->all();

        expect($characters)->toBe([
            ['name'],
            array_values(CharacterScenario::COLUMNS),
            array_values(CharacterScenario::COLUMNS),
        ]);
    }
});
