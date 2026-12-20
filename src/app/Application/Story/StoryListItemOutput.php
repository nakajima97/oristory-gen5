<?php

namespace App\Application\Story;

use DateTimeImmutable;

readonly class StoryListItemOutput
{
    public function __construct(
        public int $id,
        public string $title,
        public DateTimeImmutable $updatedAt,
    ) {}
}
