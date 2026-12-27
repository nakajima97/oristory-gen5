<?php

namespace App\Data\Era;

use Spatie\LaravelData\Data;

class EraShowPageData extends Data
{
    public function __construct(
        public EraStoryData $story,
        public EraData $era,
    ) {}
}
