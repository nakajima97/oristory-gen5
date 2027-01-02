<?php

namespace App\Infrastructure\RelationshipMap;

use App\Domain\Character\CharacterPublicId;
use App\Domain\RelationshipMap\NewPresenceChange;
use App\Domain\RelationshipMap\PresenceChange as PresenceChangeEntity;
use App\Domain\RelationshipMap\PresenceChangePublicId;
use App\Domain\RelationshipMap\PresenceChangeRepository;
use App\Domain\RelationshipMap\PresenceChangeType;
use App\Models\Character;
use App\Models\PresenceChange;

class EloquentPresenceChangeRepository implements PresenceChangeRepository
{
    private const ENTITY_RELATIONS = [
        'character:id,public_id',
        'line:id,public_id',
        'sequence:id,public_id',
        'scene:id,public_id',
    ];

    public function __construct(private PositionMapper $positions) {}

    public function findByStoryId(int $storyId): array
    {
        return PresenceChange::query()
            ->with(self::ENTITY_RELATIONS)
            ->where('story_id', $storyId)
            ->orderBy('id')
            ->get()
            ->map($this->toEntity(...))
            ->values()
            ->all();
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
            ...$this->positions->toColumns($change->position),
            'type' => $change->type->value,
        ]);
    }

    public function delete(int $id): void
    {
        PresenceChange::query()->whereKey($id)->delete();
    }

    private function toEntity(PresenceChange $change): PresenceChangeEntity
    {
        return new PresenceChangeEntity(
            id: $change->id,
            publicId: new PresenceChangePublicId($change->public_id),
            characterPublicId: new CharacterPublicId($change->character->public_id),
            position: $this->positions->toPosition($change),
            type: PresenceChangeType::from($change->type),
        );
    }
}
