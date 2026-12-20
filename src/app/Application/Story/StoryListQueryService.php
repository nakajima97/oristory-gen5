<?php

namespace App\Application\Story;

interface StoryListQueryService
{
    /**
     * @return list<StoryListItemOutput> updated_at の新しい順。同じなら id の大きい順
     */
    public function findByOwner(int $userId): array;
}
