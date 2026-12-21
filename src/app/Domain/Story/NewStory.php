<?php

namespace App\Domain\Story;

readonly class NewStory
{
    public function __construct(
        public int $ownerId,
        public string $title,
    ) {}
}
