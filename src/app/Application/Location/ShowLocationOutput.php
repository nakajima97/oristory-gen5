<?php

namespace App\Application\Location;

readonly class ShowLocationOutput
{
    public function __construct(
        public string $storyPublicId,
        public string $storyTitle,
        public string $locationPublicId,
        public string $name,
        public ?string $description,
    ) {}
}
