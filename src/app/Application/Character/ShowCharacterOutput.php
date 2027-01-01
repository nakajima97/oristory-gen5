<?php

namespace App\Application\Character;

readonly class ShowCharacterOutput
{
    public function __construct(
        public string $storyPublicId,
        public string $storyTitle,
        public string $characterPublicId,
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
}
