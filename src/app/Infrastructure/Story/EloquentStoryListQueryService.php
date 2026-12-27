<?php

namespace App\Infrastructure\Story;

use App\Application\Story\StoryListItemOutput;
use App\Application\Story\StoryListQueryService;
use App\Models\Story;
use DateTimeImmutable;

class EloquentStoryListQueryService implements StoryListQueryService
{
    public function findByOwner(int $userId): array
    {
        return Story::query()
            ->where('user_id', $userId)
            ->orderByDesc('updated_at')
            ->orderByDesc('id')
            ->get(['public_id', 'title', 'updated_at'])
            ->map(fn (Story $story): StoryListItemOutput => new StoryListItemOutput(
                publicId: $story->public_id,
                title: $story->title,
                updatedAt: DateTimeImmutable::createFromInterface($story->updated_at ?? $story->freshTimestamp()),
            ))
            ->values()
            ->all();
    }
}
