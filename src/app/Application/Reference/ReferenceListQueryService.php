<?php

namespace App\Application\Reference;

interface ReferenceListQueryService
{
    /**
     * @return list<ReferenceListItemOutput> 追加した順
     */
    public function findByStoryId(int $storyId): array;
}
