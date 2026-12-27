<?php

namespace App\Application\Era;

readonly class SaveEraInput
{
    public function __construct(
        public int $userId,
        public string $storyPublicId,
        public ?string $description,
    ) {}
}
