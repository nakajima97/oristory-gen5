<?php

namespace App\Data\Story;

use Spatie\LaravelData\Data;

class StoryShowPageData extends Data
{
    public function __construct(
        public StoryDetailData $story,
    ) {}
}
