<?php

namespace App\Application\Character;

readonly class ShowCharacterInput
{
    public function __construct(
        public int $userId,
        public string $storyPublicId,
        public string $characterPublicId,
    ) {}
}
