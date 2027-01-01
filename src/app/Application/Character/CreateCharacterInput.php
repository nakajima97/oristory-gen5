<?php

namespace App\Application\Character;

readonly class CreateCharacterInput
{
    public function __construct(
        public int $userId,
        public string $storyPublicId,
        public CharacterProfileInput $profile,
    ) {}
}
