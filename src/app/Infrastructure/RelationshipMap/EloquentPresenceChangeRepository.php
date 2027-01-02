<?php

namespace App\Infrastructure\RelationshipMap;

use App\Domain\Character\CharacterPublicId;
use App\Domain\RelationshipMap\NewPresenceChange;
use App\Domain\RelationshipMap\Position;
use App\Domain\RelationshipMap\PositionKind;
use App\Domain\RelationshipMap\PresenceChange as PresenceChangeEntity;
use App\Domain\RelationshipMap\PresenceChangePublicId;
use App\Domain\RelationshipMap\PresenceChangeRepository;
use App\Domain\RelationshipMap\PresenceChangeType;
use App\Domain\RelationshipMap\PresenceTimeline;
use App\Domain\RelationshipMap\TimelineUnit;
use App\Domain\Structure\StructureUnitPublicId;
use App\Models\Character;
use App\Models\Line;
use App\Models\PresenceChange;
use App\Models\Scene;
use App\Models\Sequence;

class EloquentPresenceChangeRepository implements PresenceChangeRepository
{
    private const ENTITY_RELATIONS = [
        'character:id,public_id',
        'line:id,public_id',
        'sequence:id,public_id',
        'scene:id,public_id',
    ];

    public function findTimeline(int $storyId): PresenceTimeline
    {
        $lines = Line::query()
            ->with(['sequences:id,line_id,public_id,summary', 'sequences.scenes:id,sequence_id,public_id,summary'])
            ->where('story_id', $storyId)
            ->orderBy('sort_order')
            ->orderBy('id')
            ->get(['id', 'public_id', 'summary'])
            ->map($this->toLineUnit(...))
            ->values()
            ->all();

        $changes = PresenceChange::query()
            ->with(self::ENTITY_RELATIONS)
            ->where('story_id', $storyId)
            ->orderBy('id')
            ->get()
            ->map($this->toEntity(...))
            ->values()
            ->all();

        return new PresenceTimeline($lines, $changes);
    }

    public function findInStory(int $storyId, PresenceChangePublicId $publicId): ?PresenceChangeEntity
    {
        $change = PresenceChange::query()
            ->with(self::ENTITY_RELATIONS)
            ->where('story_id', $storyId)
            ->where('public_id', $publicId->value)
            ->first();

        return $change === null ? null : $this->toEntity($change);
    }

    public function add(NewPresenceChange $change): void
    {
        PresenceChange::query()->create([
            'public_id' => $change->publicId->value,
            'story_id' => $change->storyId,
            'character_id' => Character::query()->where('public_id', $change->characterPublicId->value)->valueOrFail('id'),
            ...$this->toPositionColumns($change->position),
            'type' => $change->type->value,
        ]);
    }

    public function delete(int $id): void
    {
        PresenceChange::query()->whereKey($id)->delete();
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

    private function toEntity(PresenceChange $change): PresenceChangeEntity
    {
        return new PresenceChangeEntity(
            id: $change->id,
            publicId: new PresenceChangePublicId($change->public_id),
            characterPublicId: new CharacterPublicId($change->character->public_id),
            position: match (true) {
                $change->line !== null => Position::line(new StructureUnitPublicId($change->line->public_id)),
                $change->sequence !== null => Position::sequence(new StructureUnitPublicId($change->sequence->public_id)),
                $change->scene !== null => Position::scene(new StructureUnitPublicId($change->scene->public_id)),
                default => Position::start(),
            },
            type: PresenceChangeType::from($change->type),
        );
    }

    /**
     * @return array<string, mixed>
     */
    private function toPositionColumns(Position $position): array
    {
        return match ($position->kind) {
            PositionKind::Start => [],
            PositionKind::Line => ['line_id' => Line::query()->where('public_id', $position->value)->valueOrFail('id')],
            PositionKind::Sequence => ['sequence_id' => Sequence::query()->where('public_id', $position->value)->valueOrFail('id')],
            PositionKind::Scene => ['scene_id' => Scene::query()->where('public_id', $position->value)->valueOrFail('id')],
        };
    }
}
