<?php

namespace App\Infrastructure\Structure;

use App\Domain\Structure\NewLine;
use App\Domain\Structure\NewScene;
use App\Domain\Structure\NewSequence;
use App\Domain\Structure\StructureRepository;
use App\Domain\Structure\StructureUnitPublicId;
use App\Models\Line;
use App\Models\Scene;
use App\Models\Sequence;

class EloquentStructureRepository implements StructureRepository
{
    public function findLineIdInStory(int $storyId, StructureUnitPublicId $publicId): ?int
    {
        return Line::query()
            ->where('story_id', $storyId)
            ->where('public_id', $publicId->value)
            ->first(['id'])
            ?->id;
    }

    public function findSequenceIdInStory(int $storyId, StructureUnitPublicId $publicId): ?int
    {
        return Sequence::query()
            ->where('story_id', $storyId)
            ->where('public_id', $publicId->value)
            ->first(['id'])
            ?->id;
    }

    public function appendLine(NewLine $line): void
    {
        Line::query()->create([
            'public_id' => $line->publicId->value,
            'story_id' => $line->storyId,
            'summary' => $line->summary,
            'detail' => $line->detail,
            'sort_order' => 1 + (int) Line::query()->where('story_id', $line->storyId)->max('sort_order'),
        ]);
    }

    public function appendSequence(NewSequence $sequence): void
    {
        Sequence::query()->create([
            'public_id' => $sequence->publicId->value,
            'story_id' => $sequence->storyId,
            'line_id' => $sequence->lineId,
            'summary' => $sequence->summary,
            'detail' => $sequence->detail,
            'sort_order' => 1 + (int) Sequence::query()->where('line_id', $sequence->lineId)->max('sort_order'),
        ]);
    }

    public function appendScene(NewScene $scene): void
    {
        Scene::query()->create([
            'public_id' => $scene->publicId->value,
            'story_id' => $scene->storyId,
            'sequence_id' => $scene->sequenceId,
            'summary' => $scene->summary,
            'detail' => $scene->detail,
            'sort_order' => 1 + (int) Scene::query()->where('sequence_id', $scene->sequenceId)->max('sort_order'),
        ]);
    }
}
