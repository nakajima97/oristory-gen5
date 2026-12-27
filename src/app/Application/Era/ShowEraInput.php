<?php

namespace App\Application\Era;

readonly class ShowEraInput
{
    public function __construct(
        public int $userId,
        public string $storyPublicId,
    ) {}
}
