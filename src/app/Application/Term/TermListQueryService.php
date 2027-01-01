<?php

namespace App\Application\Term;

interface TermListQueryService
{
    /**
     * @return list<TermListItemOutput> 追加した順
     */
    public function findByStoryId(int $storyId): array;
}
