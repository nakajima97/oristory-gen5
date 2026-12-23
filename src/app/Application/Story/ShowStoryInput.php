<?php

namespace App\Application\Story;

readonly class ShowStoryInput
{
    public function __construct(
        public int $userId,
        public int $storyId,
    ) {}
}
