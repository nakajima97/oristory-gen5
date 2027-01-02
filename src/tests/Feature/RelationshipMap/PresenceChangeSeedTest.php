<?php

use Database\Seeders\DatabaseSeeder;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

test('seed を流すと、少なくとも 1 つの作品に、物語の始まり・ライン・シーンの記録が入る', function () {
    $this->seed(DatabaseSeeder::class);

    $stories = DB::table('presence_changes')->get()->groupBy('story_id')->filter(
        fn (Collection $changes): bool => $changes->contains(
            fn (stdClass $change): bool => $change->line_id === null && $change->sequence_id === null && $change->scene_id === null,
        )
            && $changes->whereNotNull('line_id')->isNotEmpty()
            && $changes->whereNotNull('scene_id')->isNotEmpty(),
    );

    expect($stories->all())->not->toBeEmpty();
});
