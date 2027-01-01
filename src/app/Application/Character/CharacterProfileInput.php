<?php

namespace App\Application\Character;

use App\Domain\Character\CharacterProfile;

readonly class CharacterProfileInput
{
    public function __construct(
        public string $name,
        public ?string $ageAndAppearance,
        public ?string $personality,
        public ?string $goal,
        public ?string $motivation,
        public ?string $flaw,
        public ?string $secret,
        public ?string $backstory,
        public ?string $speechStyle,
        public ?string $memo,
    ) {}

    public function toProfile(): CharacterProfile
    {
        return new CharacterProfile(
            name: $this->name,
            ageAndAppearance: $this->ageAndAppearance,
            personality: $this->personality,
            goal: $this->goal,
            motivation: $this->motivation,
            flaw: $this->flaw,
            secret: $this->secret,
            backstory: $this->backstory,
            speechStyle: $this->speechStyle,
            memo: $this->memo,
        );
    }
}
