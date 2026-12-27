<?php

namespace App\Domain\Location;

readonly class NewLocation
{
    public function __construct(
        public LocationPublicId $publicId,
        public int $storyId,
        public string $name,
        public ?string $description,
    ) {}
}
