<?php

namespace App\Application\Theme;

readonly class ShowThemeInput
{
    public function __construct(
        public int $userId,
        public string $storyPublicId,
    ) {}
}
