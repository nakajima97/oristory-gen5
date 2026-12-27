<?php

namespace App\Application\Theme;

readonly class SaveThemeInput
{
    public function __construct(
        public int $userId,
        public string $storyPublicId,
        public ?string $summary,
        public ?string $description,
    ) {}
}
