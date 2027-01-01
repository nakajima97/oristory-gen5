<?php

namespace App\Data\Reference;

use Spatie\LaravelData\Data;

class ReferenceStoryData extends Data
{
    public function __construct(
        public string $publicId,
        public string $title,
    ) {}
}
