<?php

namespace App\Infrastructure\Story;

use App\Domain\Story\NewStory;
use App\Domain\Story\Story as StoryEntity;
use App\Domain\Story\StoryPublicId;
use App\Domain\Story\StoryRepository;
use App\Models\Story;
use DateTimeImmutable;

class EloquentStoryRepository implements StoryRepository
{
    public function add(NewStory $story): void
    {
        Story::query()->create([
            'public_id' => $story->publicId->value,
            'user_id' => $story->ownerId,
            'title' => $story->title,
        ]);
    }

    public function findByPublicId(StoryPublicId $publicId): ?StoryEntity
    {
        $story = Story::query()->where('public_id', $publicId->value)->first();

        if ($story === null) {
            return null;
        }

        return new StoryEntity(
            id: $story->id,
            publicId: new StoryPublicId($story->public_id),
            ownerId: $story->user_id,
            title: $story->title,
            updatedAt: DateTimeImmutable::createFromInterface($story->updated_at ?? $story->freshTimestamp()),
        );
    }

    public function update(StoryEntity $story): void
    {
        // モデルの save() は、値が変わらないと updated_at も更新しない
        Story::query()->whereKey($story->id)->update(['title' => $story->title]);
    }

    public function touch(int $id): void
    {
        Story::query()->whereKey($id)->touch();
    }
}
