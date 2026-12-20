<?php

namespace App\Infrastructure\Story;

use App\Domain\Story\NewStory;
use App\Domain\Story\StoryRepository;
use App\Models\Story;

class EloquentStoryRepository implements StoryRepository
{
    public function add(NewStory $story): void
    {
        Story::query()->create([
            'user_id' => $story->ownerId,
            'title' => $story->title,
        ]);
    }
}
