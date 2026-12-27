<?php

namespace App\Data\Era;

use Spatie\LaravelData\Data;

class EraStoryData extends Data
{
    public function __construct(
        public int $id,
        public string $title,
    ) {}
}
