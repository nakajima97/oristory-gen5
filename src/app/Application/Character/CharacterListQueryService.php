<?php

namespace App\Application\Character;

interface CharacterListQueryService
{
    public const AGE_AND_APPEARANCE_EXCERPT_LENGTH = 300;

    /**
     * @return list<CharacterListItemOutput> 追加した順。ageAndAppearanceExcerpt は年齢・外見の先頭 AGE_AND_APPEARANCE_EXCERPT_LENGTH 文字
     */
    public function findByStoryId(int $storyId): array;
}
