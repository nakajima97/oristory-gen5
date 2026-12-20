<?php

namespace App\Application\Story;

readonly class CreateStoryInput
{
    public function __construct(
        public int $userId,
        public string $title,
    ) {}
}
