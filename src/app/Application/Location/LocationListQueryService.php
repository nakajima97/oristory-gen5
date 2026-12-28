<?php

namespace App\Application\Location;

interface LocationListQueryService
{
    public const DESCRIPTION_EXCERPT_LENGTH = 300;

    /**
     * @return list<LocationListItemOutput> 登録した順。descriptionExcerpt は説明の先頭 DESCRIPTION_EXCERPT_LENGTH 文字
     */
    public function findByStoryId(int $storyId): array;
}
