<?php

namespace App\Domain\Character;

readonly class NewCharacter
{
    public function __construct(
        public CharacterPublicId $publicId,
        public int $storyId,
        public CharacterProfile $profile,
    ) {}
}
