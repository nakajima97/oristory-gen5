<?php

namespace App\Domain\Character;

readonly class Character
{
    public function __construct(
        public int $id,
        public CharacterPublicId $publicId,
        public int $storyId,
        public CharacterProfile $profile,
    ) {}

    public function edit(CharacterProfile $profile): self
    {
        return new self(
            id: $this->id,
            publicId: $this->publicId,
            storyId: $this->storyId,
            profile: $profile,
        );
    }
}
