<?php

namespace App\Infrastructure\Structure;

use App\Application\Structure\LineOutput;
use App\Application\Structure\SceneOutput;
use App\Application\Structure\SequenceOutput;
use App\Application\Structure\StructureQueryService;
use App\Models\Line;
use App\Models\Scene;
use App\Models\Sequence;

class EloquentStructureQueryService implements StructureQueryService
{
    public function findLinesByStoryId(int $storyId): array
    {
        return Line::query()
            ->with('sequences.scenes')
            ->where('story_id', $storyId)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get()
            ->map(fn (Line $line): LineOutput => new LineOutput(
                publicId: $line->public_id,
                summary: $line->summary,
                detail: $line->detail,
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
            scenes: $sequence->scenes->map(fn (Scene $scene): SceneOutput => new SceneOutput(
                publicId: $scene->public_id,
                summary: $scene->summary,
                detail: $scene->detail,
            ))->values()->all(),
        );
    }
}
