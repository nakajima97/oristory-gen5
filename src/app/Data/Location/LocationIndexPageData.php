<?php

namespace App\Data\Location;

use Spatie\LaravelData\Data;

class LocationIndexPageData extends Data
{
    /**
     * @param  array<int, LocationListItemData>  $locations  登録した順
     */
    public function __construct(
        public LocationStoryData $story,
        public array $locations,
    ) {}
}
