<?php

use Database\Seeders\DatabaseSeeder;
use Illuminate\Support\Facades\DB;

test('seed を流すと作品が 5 件、テーマが 4 件でき、4 件は 2 項目とも値があり、残り 1 件の作品には行が無い', function () {
    $this->seed(DatabaseSeeder::class);

    $this->assertDatabaseCount('stories', 5);
    $this->assertDatabaseCount('themes', 4);

    foreach (DB::table('themes')->get() as $theme) {
        expect($theme->summary)->toBeString()->not->toBeEmpty();
        expect($theme->description)->toBeString()->not->toBeEmpty();
    }

    $storiesWithoutTheme = DB::table('stories')
        ->whereNotIn('id', DB::table('themes')->select('story_id'))
        ->count();
    expect($storiesWithoutTheme)->toBe(1);
});
