<?php

namespace App\Infrastructure\Reference;

use App\Application\Reference\ReferenceListItemOutput;
use App\Application\Reference\ReferenceListQueryService;
use App\Models\Reference;

class EloquentReferenceListQueryService implements ReferenceListQueryService
{
    public function findByStoryId(int $storyId): array
    {
        return Reference::query()
            ->where('story_id', $storyId)
            ->orderBy('id')
            ->get(['public_id', 'title', 'author', 'source', 'memo'])
            ->map(fn (Reference $reference): ReferenceListItemOutput => new ReferenceListItemOutput(
                publicId: $reference->public_id,
                title: $reference->title,
                author: $reference->author,
                source: $reference->source,
                memo: $reference->memo,
            ))
            ->values()
            ->all();
    }
}
