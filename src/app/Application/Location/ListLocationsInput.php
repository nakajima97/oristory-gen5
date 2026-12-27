<?php

namespace App\Application\Location;

readonly class ListLocationsInput
{
    public function __construct(
        public int $userId,
        public string $storyPublicId,
    ) {}
}
