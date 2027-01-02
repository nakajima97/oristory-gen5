<?php

namespace App\Infrastructure\Structure;

use App\Application\Structure\LineOutput;
use App\Application\Structure\SceneOutput;
use App\Application\Structure\SequenceOutput;
use App\Application\Structure\StructureQueryService;
use App\Models\Line;
use App\Models\Scene;
use App\Models\Sequence;
use Illuminate\Database\Eloquent\Relations\Relation;

class EloquentStructureQueryService implements StructureQueryService
{
    public function findLinesByStoryId(int $storyId): array
    {
        return Line::query()
            ->withCount(['presenceChanges', 'relationshipChanges'])
            ->with([
                'sequences' => fn (Relation $sequences) => $sequences->withCount(['presenceChanges', 'relationshipChanges']),
                'sequences.scenes' => fn (Relation $scenes) => $scenes->withCount(['presenceChanges', 'relationshipChanges']),
            ])
            ->where('story_id', $storyId)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (Line $line): LineOutput => new LineOutput(
                publicId: $line->public_id,
                summary: $line->summary,
                detail: $line->detail,
                presenceChangeCount: (int) $line->presence_changes_count,
                relationshipChangeCount: (int) $line->relationship_changes_count,
                sequences: $line->sequences->map($this->toSequenceOutput(...))->values()->all(),
            ))
            ->values()
            ->all();
    }

    private function toSequenceOutput(Sequence $sequence): SequenceOutput
    {
        return new SequenceOutput(
            publicId: $sequence->public_id,
            summary: $sequence->summary,
            detail: $sequence->detail,
            presenceChangeCount: (int) $sequence->presence_changes_count,
            relationshipChangeCount: (int) $sequence->relationship_changes_count,
            scenes: $sequence->scenes->map(fn (Scene $scene): SceneOutput => new SceneOutput(
                publicId: $scene->public_id,
                summary: $scene->summary,
                detail: $scene->detail,
                presenceChangeCount: (int) $scene->presence_changes_count,
                relationshipChangeCount: (int) $scene->relationship_changes_count,
            ))->values()->all(),
        );
    }
}
