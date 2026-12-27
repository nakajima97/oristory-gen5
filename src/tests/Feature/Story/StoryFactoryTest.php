<?php

use Database\Factories\StoryFactory;
use Illuminate\Support\Facades\DB;

test('ファクトリは、作品ごとに異なる公開 ID（半角英数字 21 文字）を付ける', function () {
    StoryFactory::new()->count(3)->create();

    $publicIds = DB::table('stories')->pluck('public_id');
    expect($publicIds)->toHaveCount(3);
    expect($publicIds->unique())->toHaveCount(3);
    expect($publicIds->all())->each->toMatch('/\A[A-Za-z0-9]{21}\z/');
});
