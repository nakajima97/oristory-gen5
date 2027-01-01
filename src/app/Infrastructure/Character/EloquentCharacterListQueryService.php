<?php

namespace App\Infrastructure\Character;

use App\Application\Character\CharacterListItemOutput;
use App\Application\Character\CharacterListQueryService;
use App\Models\Character;

class EloquentCharacterListQueryService implements CharacterListQueryService
{
    public function findByStoryId(int $storyId): array
    {
        return Character::query()
            ->where('story_id', $storyId)
            ->orderBy('id')
            ->select(['public_id', 'name'])
            ->selectRaw('SUBSTR(age_and_appearance, 1, ?) AS age_and_appearance_excerpt', [self::AGE_AND_APPEARANCE_EXCERPT_LENGTH])
            ->get()
            ->map(fn (Character $character): CharacterListItemOutput => new CharacterListItemOutput(
                publicId: $character->public_id,
                name: $character->name,
                ageAndAppearanceExcerpt: $character->getAttribute('age_and_appearance_excerpt'),
            ))
            ->values()
            ->all();
    }
}
