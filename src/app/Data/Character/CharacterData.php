<?php

namespace App\Data\Character;

use Spatie\LaravelData\Data;

/** 名前以外の項目は、未記入なら null */
class CharacterData extends Data
{
    public function __construct(
        public string $publicId,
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
