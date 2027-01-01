<?php

namespace App\Data\Reference;

use Spatie\LaravelData\Data;

class ReferenceIndexPageData extends Data
{
    /**
     * @param  array<int, ReferenceData>  $references  追加した順
     */
    public function __construct(
        public ReferenceStoryData $story,
        public array $references,
    ) {}
}
