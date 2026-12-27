<?php

namespace App\Application\Location;

readonly class CreateLocationInput
{
    public function __construct(
        public int $userId,
        public string $storyPublicId,
        public string $name,
        public ?string $description,
    ) {}
}
