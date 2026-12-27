<?php

namespace App\Domain\Theme;

readonly class Theme
{
    public function __construct(
        public int $storyId,
        public ?string $summary,
        public ?string $description,
    ) {}
}
