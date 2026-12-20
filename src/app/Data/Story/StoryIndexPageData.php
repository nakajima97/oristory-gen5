<?php

namespace App\Data\Story;

use Spatie\LaravelData\Data;

class StoryIndexPageData extends Data
{
    /**
     * @param  array<int, StoryListItemData>  $stories  updated_at の新しい順
     */
    public function __construct(
        public array $stories,
    ) {}
}
