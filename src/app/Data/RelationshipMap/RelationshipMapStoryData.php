<?php

namespace App\Data\RelationshipMap;

use Spatie\LaravelData\Data;

class RelationshipMapStoryData extends Data
{
    public function __construct(
        public string $publicId,
        public string $title,
    ) {}
}
