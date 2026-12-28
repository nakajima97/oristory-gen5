<?php

namespace App\Application\Location;

readonly class ShowLocationInput
{
    public function __construct(
        public int $userId,
        public string $storyPublicId,
        public string $locationPublicId,
    ) {}
}
