<?php

namespace App\Domain\Era;

readonly class Era
{
    public function __construct(
        public int $storyId,
        public ?string $description,
    ) {}
}
