<?php

use Database\Seeders\DatabaseSeeder;
use Illuminate\Support\Facades\DB;

test('seed を流すと、テーマのある 4 作品に用語が 3 件ずつ（読みと説明あり 2 件、名前だけ 1 件）でき、残り 1 作品には無い', function () {
    $this->seed(DatabaseSeeder::class);

    $this->assertDatabaseCount('stories', 5);
    $this->assertDatabaseCount('themes', 4);

    $terms = DB::table('terms')->get();
    expect($terms->pluck('story_id')->unique()->sort()->values()->all())
        ->toBe(DB::table('themes')->orderBy('story_id')->pluck('story_id')->all());

    foreach ($terms->groupBy('story_id') as $termsOfStory) {
        expect($termsOfStory)->toHaveCount(3);
        expect($termsOfStory->whereNull('reading')->whereNull('description'))->toHaveCount(1);
        expect($termsOfStory->filter(fn (stdClass $term): bool => (string) $term->reading !== '' && (string) $term->description !== ''))->toHaveCount(2);
    }
});
