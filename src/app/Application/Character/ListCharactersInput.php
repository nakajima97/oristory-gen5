<?php

namespace App\Application\Character;

readonly class ListCharactersInput
{
    public function __construct(
        public int $userId,
        public string $storyPublicId,
    ) {}
}
