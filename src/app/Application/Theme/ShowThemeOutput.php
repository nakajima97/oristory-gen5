<?php

namespace App\Application\Theme;

readonly class ShowThemeOutput
{
    public function __construct(
        public string $storyPublicId,
        public string $storyTitle,
        public ?string $summary,
        public ?string $description,
    ) {}
}
