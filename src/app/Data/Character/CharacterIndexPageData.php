<?php

namespace App\Data\Character;

use Spatie\LaravelData\Data;

class CharacterIndexPageData extends Data
{
    /**
     * @param  array<int, CharacterListItemData>  $characters  追加した順
     */
    public function __construct(
        public CharacterStoryData $story,
        public array $characters,
    ) {}
}
