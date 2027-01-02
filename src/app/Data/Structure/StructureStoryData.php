<?php

namespace App\Data\Structure;

use Spatie\LaravelData\Data;

class StructureStoryData extends Data
{
    public function __construct(
        public string $publicId,
        public string $title,
    ) {}
}
