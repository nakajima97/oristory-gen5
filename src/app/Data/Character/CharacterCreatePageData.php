<?php

namespace App\Data\Character;

use Spatie\LaravelData\Data;

class CharacterCreatePageData extends Data
{
    public function __construct(
        public CharacterStoryData $story,
    ) {}
}
