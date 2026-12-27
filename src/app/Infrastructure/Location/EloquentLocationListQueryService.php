<?php

namespace App\Infrastructure\Location;

use App\Application\Location\LocationListItemOutput;
use App\Application\Location\LocationListQueryService;
use App\Models\Location;

class EloquentLocationListQueryService implements LocationListQueryService
{
    public function findByStoryId(int $storyId): array
    {
        return Location::query()
            ->where('story_id', $storyId)
            ->orderBy('id')
            ->select(['public_id', 'name'])
            ->selectRaw('SUBSTR(description, 1, ?) AS description_excerpt', [self::DESCRIPTION_EXCERPT_LENGTH])
            ->get()
            ->map(fn (Location $location): LocationListItemOutput => new LocationListItemOutput(
                publicId: $location->public_id,
                name: $location->name,
                descriptionExcerpt: $location->getAttribute('description_excerpt'),
            ))
            ->values()
            ->all();
    }
}
