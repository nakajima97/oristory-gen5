<?php

namespace App\Application\Era;

readonly class ShowEraOutput
{
    public function __construct(
        public string $storyPublicId,
        public string $storyTitle,
        public ?string $description,
    ) {}
}
