<?php

namespace App\Infrastructure\RelationshipMap;

use App\Domain\Character\CharacterPublicId;
use App\Domain\RelationshipMap\NewRelationshipChange;
use App\Domain\RelationshipMap\RelationshipChange as RelationshipChangeEntity;
use App\Domain\RelationshipMap\RelationshipChangePublicId;
use App\Domain\RelationshipMap\RelationshipChangeRepository;
use App\Domain\RelationshipMap\RelationshipDirection;
use App\Models\Character;
use App\Models\RelationshipChange;

class EloquentRelationshipChangeRepository implements RelationshipChangeRepository
{
    private const ENTITY_RELATIONS = [
        'source:id,public_id',
        'target:id,public_id',
        'line:id,public_id',
        'sequence:id,public_id',
        'scene:id,public_id',
    ];

    public function __construct(private PositionMapper $positions) {}

    public function findByStoryId(int $storyId): array
    {
        return RelationshipChange::query()
            ->with(self::ENTITY_RELATIONS)
            ->where('story_id', $storyId)
            ->orderBy('id')
            ->get()
            ->map($this->toEntity(...))
            ->values()
            ->all();
    }

    public function findInStory(int $storyId, RelationshipChangePublicId $publicId): ?RelationshipChangeEntity
    {
        $change = RelationshipChange::query()
            ->with(self::ENTITY_RELATIONS)
            ->where('story_id', $storyId)
            ->where('public_id', $publicId->value)
            ->first();

        return $change === null ? null : $this->toEntity($change);
    }

    public function add(NewRelationshipChange $change): void
    {
        RelationshipChange::query()->create([
            'public_id' => $change->publicId->value,
            'story_id' => $change->storyId,
            'source_character_id' => $this->findCharacterId($change->direction->source),
            'target_character_id' => $this->findCharacterId($change->direction->target),
            ...$this->positions->toColumns($change->position),
            'label' => $change->label,
        ]);
    }

    public function delete(int $id): void
    {
        RelationshipChange::query()->whereKey($id)->delete();
    }

    private function findCharacterId(CharacterPublicId $publicId): mixed
    {
        return Character::query()->where('public_id', $publicId->value)->valueOrFail('id');
    }

    private function toEntity(RelationshipChange $change): RelationshipChangeEntity
    {
        return new RelationshipChangeEntity(
            id: $change->id,
            publicId: new RelationshipChangePublicId($change->public_id),
            direction: new RelationshipDirection(
                source: new CharacterPublicId($change->source->public_id),
                target: new CharacterPublicId($change->target->public_id),
            ),
            position: $this->positions->toPosition($change),
            label: $change->label,
        );
    }
}
