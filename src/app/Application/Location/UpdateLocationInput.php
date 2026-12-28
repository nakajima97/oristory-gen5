<?php

namespace App\Application\Location;

readonly class UpdateLocationInput
{
    public function __construct(
        public int $userId,
        public string $storyPublicId,
        public string $locationPublicId,
        public string $name,
        public ?string $description,
    ) {}
}
