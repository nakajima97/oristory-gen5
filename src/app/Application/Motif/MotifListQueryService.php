<?php

namespace App\Application\Motif;

interface MotifListQueryService
{
    /**
     * @return list<MotifListItemOutput> 追加した順
     */
    public function findByStoryId(int $storyId): array;
}
