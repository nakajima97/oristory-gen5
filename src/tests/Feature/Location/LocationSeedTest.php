<?php

use Database\Seeders\DatabaseSeeder;
use Illuminate\Support\Facades\DB;

test('seed を流すと、作品 5 件のうちテーマのある 4 件に舞台が 3 件ずつ（説明ありが 2 件、null が 1 件）でき、残り 1 件の作品には舞台が無い', function () {
    $this->seed(DatabaseSeeder::class);

    $this->assertDatabaseCount('stories', 5);
    $this->assertDatabaseCount('themes', 4);
    $this->assertDatabaseCount('locations', 12);

    foreach (DB::table('themes')->pluck('story_id') as $storyId) {
        $descriptions = DB::table('locations')->where('story_id', $storyId)->pluck('description');

        expect($descriptions)->toHaveCount(3);
        expect($descriptions->whereNull())->toHaveCount(1);
        expect($descriptions->filter())->toHaveCount(2);
    }
});
