<?php

namespace App\Infrastructure\Motif;

use App\Application\Motif\MotifListItemOutput;
use App\Application\Motif\MotifListQueryService;
use App\Models\Motif;

class EloquentMotifListQueryService implements MotifListQueryService
{
    public function findByStoryId(int $storyId): array
    {
        return Motif::query()
            ->where('story_id', $storyId)
            ->orderBy('id')
            ->get(['public_id', 'name', 'description'])
            ->map(fn (Motif $motif): MotifListItemOutput => new MotifListItemOutput(
                publicId: $motif->public_id,
                name: $motif->name,
                description: $motif->description,
            ))
            ->values()
            ->all();
    }
}
