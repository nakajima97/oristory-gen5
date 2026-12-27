<?php

namespace App\Data\Era;

use Spatie\LaravelData\Data;

class EraStoryData extends Data
{
    public function __construct(
        public string $publicId,
        public string $title,
    ) {}
}
