<?php

namespace App\Application\Character;

readonly class ListCharactersOutput
{
    /**
     * @param  list<CharacterListItemOutput>  $characters  追加した順
     */
    public function __construct(
        public string $storyPublicId,
        public string $storyTitle,
        public array $characters,
    ) {}
}
