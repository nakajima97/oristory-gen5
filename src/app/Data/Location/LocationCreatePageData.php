<?php

namespace App\Data\Location;

use Spatie\LaravelData\Data;

class LocationCreatePageData extends Data
{
    public function __construct(
        public LocationStoryData $story,
    ) {}
}
