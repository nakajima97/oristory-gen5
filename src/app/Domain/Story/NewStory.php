<?php

namespace App\Domain\Story;

readonly class NewStory
{
    public function __construct(
        public StoryPublicId $publicId,
        public int $ownerId,
        public string $title,
    ) {}
}
