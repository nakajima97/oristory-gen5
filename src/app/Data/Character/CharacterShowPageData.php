<?php

namespace App\Data\Character;

use Spatie\LaravelData\Data;

class CharacterShowPageData extends Data
{
    public function __construct(
        public CharacterStoryData $story,
        public CharacterData $character,
    ) {}
}
