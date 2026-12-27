<?php

namespace App\Application\Story;

use DateTimeImmutable;

readonly class StoryListItemOutput
{
    public function __construct(
        public string $publicId,
        public string $title,
        public DateTimeImmutable $updatedAt,
    ) {}
}
