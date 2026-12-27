<?php

use Database\Seeders\DatabaseSeeder;
use Illuminate\Support\Facades\DB;

test('seed を流すと、作品 5 件のうちテーマのある 4 件に説明の入った時代背景ができ、残り 1 件の作品には行が無い', function () {
    $this->seed(DatabaseSeeder::class);

    $this->assertDatabaseCount('stories', 5);
    $this->assertDatabaseCount('themes', 4);
    $this->assertDatabaseCount('eras', 4);

    foreach (DB::table('eras')->get() as $era) {
        expect($era->description)->toBeString()->not->toBeEmpty();
    }

    expect(DB::table('eras')->orderBy('story_id')->pluck('story_id')->all())
        ->toBe(DB::table('themes')->orderBy('story_id')->pluck('story_id')->all());
});
