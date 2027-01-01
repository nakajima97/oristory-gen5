<?php

namespace App\Application\Character;

readonly class CharacterListItemOutput
{
    public function __construct(
        public string $publicId,
        public string $name,
        public ?string $ageAndAppearanceExcerpt,
    ) {}
}
