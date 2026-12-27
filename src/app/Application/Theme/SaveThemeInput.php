<?php

namespace App\Application\Theme;

readonly class SaveThemeInput
{
    public function __construct(
        public int $userId,
        public int $storyId,
        public ?string $summary,
        public ?string $description,
    ) {}
}
