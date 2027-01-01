<?php

namespace App\Application\Character;

readonly class UpdateCharacterInput
{
    public function __construct(
        public int $userId,
        public string $storyPublicId,
        public string $characterPublicId,
        public CharacterProfileInput $profile,
    ) {}
}
