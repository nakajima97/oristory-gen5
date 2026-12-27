<?php

namespace App\Domain\Story;

class StoryPolicy
{
    public function canView(Story $story, int $userId): bool
    {
        return $story->ownerId === $userId;
    }

    public function canEdit(Story $story, int $userId): bool
    {
        return $story->ownerId === $userId;
    }
}
