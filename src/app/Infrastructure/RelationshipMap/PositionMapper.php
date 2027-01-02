<?php

namespace App\Infrastructure\RelationshipMap;

use App\Domain\RelationshipMap\Position;
use App\Domain\RelationshipMap\PositionKind;
use App\Domain\Structure\StructureUnitPublicId;
use App\Models\Line;
use App\Models\PresenceChange;
use App\Models\RelationshipChange;
use App\Models\Scene;
use App\Models\Sequence;

/**
 * 記録した位置と、line_id・sequence_id・scene_id の列を変換する
 */
class PositionMapper
{
    public function toPosition(PresenceChange|RelationshipChange $change): Position
    {
        return match (true) {
            $change->line !== null => Position::line(new StructureUnitPublicId($change->line->public_id)),
            $change->sequence !== null => Position::sequence(new StructureUnitPublicId($change->sequence->public_id)),
            $change->scene !== null => Position::scene(new StructureUnitPublicId($change->scene->public_id)),
            default => Position::start(),
        };
    }

    /**
     * @return array<string, mixed>
     */
    public function toColumns(Position $position): array
    {
        return match ($position->kind) {
            PositionKind::Start => [],
            PositionKind::Line => ['line_id' => Line::query()->where('public_id', $position->value)->valueOrFail('id')],
            PositionKind::Sequence => ['sequence_id' => Sequence::query()->where('public_id', $position->value)->valueOrFail('id')],
            PositionKind::Scene => ['scene_id' => Scene::query()->where('public_id', $position->value)->valueOrFail('id')],
        };
    }
}
