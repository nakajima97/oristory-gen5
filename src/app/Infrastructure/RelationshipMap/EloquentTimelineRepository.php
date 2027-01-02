<?php

namespace App\Infrastructure\RelationshipMap;

use App\Domain\RelationshipMap\Position;
use App\Domain\RelationshipMap\Timeline;
use App\Domain\RelationshipMap\TimelineRepository;
use App\Domain\RelationshipMap\TimelineUnit;
use App\Domain\Structure\StructureUnitPublicId;
use App\Models\Line;
use App\Models\Scene;
use App\Models\Sequence;

class EloquentTimelineRepository implements TimelineRepository
{
    public function findByStoryId(int $storyId): Timeline
    {
        return new Timeline(
            Line::query()
                ->with(['sequences:id,line_id,public_id,summary', 'sequences.scenes:id,sequence_id,public_id,summary'])
                ->where('story_id', $storyId)
                ->orderBy('sort_order')
                ->orderBy('id')
                ->get(['id', 'public_id', 'summary'])
                ->map($this->toLineUnit(...))
                ->values()
                ->all(),
        );
    }

    private function toLineUnit(Line $line): TimelineUnit
    {
        return new TimelineUnit(
            Position::line(new StructureUnitPublicId($line->public_id)),
            $line->summary,
            $line->sequences->map($this->toSequenceUnit(...))->values()->all(),
        );
    }

    private function toSequenceUnit(Sequence $sequence): TimelineUnit
    {
        return new TimelineUnit(
            Position::sequence(new StructureUnitPublicId($sequence->public_id)),
            $sequence->summary,
            $sequence->scenes->map(fn (Scene $scene): TimelineUnit => new TimelineUnit(
                Position::scene(new StructureUnitPublicId($scene->public_id)),
                $scene->summary,
                [],
            ))->values()->all(),
        );
    }
}
