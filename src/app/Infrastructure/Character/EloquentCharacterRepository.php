<?php

namespace App\Infrastructure\Character;

use App\Domain\Character\Character as CharacterEntity;
use App\Domain\Character\CharacterProfile;
use App\Domain\Character\CharacterPublicId;
use App\Domain\Character\CharacterRepository;
use App\Domain\Character\NewCharacter;
use App\Models\Character;

class EloquentCharacterRepository implements CharacterRepository
{
    public function add(NewCharacter $character): void
    {
        Character::query()->create([
            'public_id' => $character->publicId->value,
            'story_id' => $character->storyId,
            ...$this->toColumns($character->profile),
        ]);
    }

    public function findInStory(int $storyId, CharacterPublicId $publicId): ?CharacterEntity
    {
        $character = Character::query()
            ->where('story_id', $storyId)
            ->where('public_id', $publicId->value)
            ->first();

        if ($character === null) {
            return null;
        }

        return new CharacterEntity(
            id: $character->id,
            publicId: new CharacterPublicId($character->public_id),
            storyId: $character->story_id,
            profile: new CharacterProfile(
                name: $character->name,
                ageAndAppearance: $character->age_and_appearance,
                personality: $character->personality,
                goal: $character->goal,
                motivation: $character->motivation,
                flaw: $character->flaw,
                secret: $character->secret,
                backstory: $character->backstory,
                speechStyle: $character->speech_style,
                memo: $character->memo,
            ),
        );
    }

    public function existAllInStory(int $storyId, array $publicIds): bool
    {
        return Character::query()
            ->where('story_id', $storyId)
            ->whereIn('public_id', array_map(fn (CharacterPublicId $publicId): string => $publicId->value, $publicIds))
            ->count() === count($publicIds);
    }

    public function update(CharacterEntity $character): void
    {
        Character::query()->whereKey($character->id)->update($this->toColumns($character->profile));
    }

    /**
     * @return array<string, string|null>
     */
    private function toColumns(CharacterProfile $profile): array
    {
        return [
            'name' => $profile->name,
            'age_and_appearance' => $profile->ageAndAppearance,
            'personality' => $profile->personality,
            'goal' => $profile->goal,
            'motivation' => $profile->motivation,
            'flaw' => $profile->flaw,
            'secret' => $profile->secret,
            'backstory' => $profile->backstory,
            'speech_style' => $profile->speechStyle,
            'memo' => $profile->memo,
        ];
    }
}
