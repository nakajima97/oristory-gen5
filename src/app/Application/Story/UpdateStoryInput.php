<?php

namespace App\Application\Story;

readonly class UpdateStoryInput
{
    public function __construct(
        public int $userId,
        public string $publicId,
        public string $title,
    ) {}
}
