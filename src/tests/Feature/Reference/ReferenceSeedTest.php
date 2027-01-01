<?php

use Database\Seeders\DatabaseSeeder;
use Illuminate\Support\Facades\DB;

test('seed を流すと、テーマのある 4 作品に参考文献が 3 件ずつ（全項目あり 2 件、タイトルだけ 1 件）でき、残り 1 作品には無い', function () {
    $this->seed(DatabaseSeeder::class);

    $this->assertDatabaseCount('stories', 5);
    $this->assertDatabaseCount('themes', 4);

    $references = DB::table('references')->get();
    expect($references->pluck('story_id')->unique()->sort()->values()->all())
        ->toBe(DB::table('themes')->orderBy('story_id')->pluck('story_id')->all());

    foreach ($references->groupBy('story_id') as $referencesOfStory) {
        expect($referencesOfStory)->toHaveCount(3);
        expect($referencesOfStory->every(fn (stdClass $reference): bool => $reference->title !== ''))->toBeTrue();
        expect($referencesOfStory->whereNull('author')->whereNull('source')->whereNull('memo'))->toHaveCount(1);
        expect($referencesOfStory->filter(
            fn (stdClass $reference): bool => (string) $reference->author !== ''
                && (string) $reference->source !== ''
                && (string) $reference->memo !== ''
        ))->toHaveCount(2);
    }
});
