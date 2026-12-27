<?php

namespace App\Infrastructure\Era;

use App\Domain\Era\Era as EraEntity;
use App\Domain\Era\EraRepository;
use App\Models\Era;

class EloquentEraRepository implements EraRepository
{
    public function findByStoryId(int $storyId): ?EraEntity
    {
        $era = Era::query()->where('story_id', $storyId)->first();

        if ($era === null) {
            return null;
        }

        return new EraEntity(
            storyId: $era->story_id,
            description: $era->description,
        );
    }

    public function save(EraEntity $era): void
    {
        Era::query()->updateOrCreate(
            ['story_id' => $era->storyId],
            ['description' => $era->description],
        );
    }
}
