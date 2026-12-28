<?php

namespace App\Data\Location;

use Spatie\LaravelData\Data;

class LocationStoryData extends Data
{
    public function __construct(
        public string $publicId,
        public string $title,
    ) {}
}
