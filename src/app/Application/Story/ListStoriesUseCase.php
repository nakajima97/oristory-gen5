<?php

namespace App\Application\Story;

interface ListStoriesUseCase
{
    /**
     * @return list<StoryListItemOutput> updated_at の新しい順。同じなら id の大きい順
     */
    public function execute(ListStoriesInput $input): array;
}
