<?php

namespace App\Domain\Story;

use DateTimeImmutable;

readonly class Story
{
    public function __construct(
        public int $id,
        public StoryPublicId $publicId,
        public int $ownerId,
        public string $title,
        public DateTimeImmutable $updatedAt,
    ) {}
}
