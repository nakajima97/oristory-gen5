<?php

namespace App\Application\Location;

readonly class ListLocationsOutput
{
    /**
     * @param  list<LocationListItemOutput>  $locations  登録した順
     */
    public function __construct(
        public string $storyPublicId,
        public string $storyTitle,
        public array $locations,
    ) {}
}
