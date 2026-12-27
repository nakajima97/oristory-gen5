<?php

namespace App\Data\Location;

use Spatie\LaravelData\Data;

class LocationEditPageData extends Data
{
    public function __construct(
        public LocationStoryData $story,
        public LocationData $location,
    ) {}
}
