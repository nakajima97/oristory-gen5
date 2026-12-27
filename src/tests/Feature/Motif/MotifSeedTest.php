<?php

use Database\Seeders\DatabaseSeeder;
use Illuminate\Support\Facades\DB;

test('seed を流すと、テーマのある 4 作品にモチーフが 3 件ずつ（説明あり 2 件、null 1 件）でき、残り 1 作品には無い', function () {
    $this->seed(DatabaseSeeder::class);

    $this->assertDatabaseCount('stories', 5);
    $this->assertDatabaseCount('themes', 4);

    $motifs = DB::table('motifs')->get();
    expect($motifs->pluck('story_id')->unique()->sort()->values()->all())
        ->toBe(DB::table('themes')->orderBy('story_id')->pluck('story_id')->all());

    foreach ($motifs->groupBy('story_id') as $motifsOfStory) {
        expect($motifsOfStory)->toHaveCount(3);
        expect($motifsOfStory->whereNull('description'))->toHaveCount(1);
        expect($motifsOfStory->filter(fn (stdClass $motif): bool => (string) $motif->description !== ''))->toHaveCount(2);
    }
});
