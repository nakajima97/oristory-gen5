<?php

namespace App\Domain\Story;

interface StoryRepository
{
    public function add(NewStory $story): void;

    public function findByPublicId(StoryPublicId $publicId): ?Story;
}
