<?php

namespace App\Data\Character;

use Spatie\LaravelData\Data;

class CharacterStoryData extends Data
{
    public function __construct(
        public string $publicId,
        public string $title,
    ) {}
}
