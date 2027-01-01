<?php

namespace App\Data\Character;

use Spatie\LaravelData\Data;

class CharacterListItemData extends Data
{
    public function __construct(
        public string $publicId,
        public string $name,
        /** 年齢・外見の先頭 300 文字。未記入なら null */
        public ?string $ageAndAppearanceExcerpt,
    ) {}
}
