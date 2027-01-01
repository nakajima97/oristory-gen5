<?php

namespace App\Infrastructure\Term;

use App\Application\Term\TermListItemOutput;
use App\Application\Term\TermListQueryService;
use App\Models\Term;

class EloquentTermListQueryService implements TermListQueryService
{
    public function findByStoryId(int $storyId): array
    {
        return Term::query()
            ->where('story_id', $storyId)
            ->orderBy('id')
            ->get(['public_id', 'name', 'reading', 'description'])
            ->map(fn (Term $term): TermListItemOutput => new TermListItemOutput(
                publicId: $term->public_id,
                name: $term->name,
                reading: $term->reading,
                description: $term->description,
            ))
            ->values()
            ->all();
    }
}
