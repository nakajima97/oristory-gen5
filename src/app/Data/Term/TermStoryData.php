<?php

namespace App\Data\Term;

use Spatie\LaravelData\Data;

class TermStoryData extends Data
{
    public function __construct(
        public string $publicId,
        public string $title,
    ) {}
}
