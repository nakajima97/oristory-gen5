<?php

namespace App\Application\Location;

readonly class LocationListItemOutput
{
    public function __construct(
        public string $publicId,
        public string $name,
        public ?string $descriptionExcerpt,
    ) {}
}
