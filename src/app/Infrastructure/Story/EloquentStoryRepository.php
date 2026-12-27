<?php

namespace App\Infrastructure\Story;

use App\Domain\Story\NewStory;
use App\Domain\Story\Story as StoryEntity;
use App\Domain\Story\StoryRepository;
use App\Models\Story;
use DateTimeImmutable;

class EloquentStoryRepository implements StoryRepository
{
    public function add(NewStory $story): void
    {
        Story::query()->create([
            'user_id' => $story->ownerId,
            'title' => $story->title,
        ]);
    }

    public function find(int $id): ?StoryEntity
    {
        $story = Story::query()->find($id);

        if ($story === null) {
            return null;
        }

        return new StoryEntity(
            id: $story->id,
            ownerId: $story->user_id,
            title: $story->title,
            updatedAt: DateTimeImmutable::createFromInterface($story->updated_at ?? $story->freshTimestamp()),
        );
    }

    public function touch(int $id): void
    {
        Story::query()->whereKey($id)->touch();
    }
}
