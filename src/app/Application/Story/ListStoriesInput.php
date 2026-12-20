<?php

namespace App\Application\Story;

readonly class ListStoriesInput
{
    public function __construct(
        public int $userId,
    ) {}
}
