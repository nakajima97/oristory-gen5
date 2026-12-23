<?php

namespace App\Application\Story;

use DateTimeImmutable;

readonly class ShowStoryOutput
{
    public function __construct(
        public string $title,
        public DateTimeImmutable $updatedAt,
    ) {}
}
