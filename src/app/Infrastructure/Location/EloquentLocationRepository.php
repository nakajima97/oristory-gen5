<?php

namespace App\Infrastructure\Location;

use App\Domain\Location\Location as LocationEntity;
use App\Domain\Location\LocationPublicId;
use App\Domain\Location\LocationRepository;
use App\Domain\Location\NewLocation;
use App\Models\Location;

class EloquentLocationRepository implements LocationRepository
{
    public function add(NewLocation $location): void
    {
        Location::query()->create([
            'public_id' => $location->publicId->value,
            'story_id' => $location->storyId,
            'name' => $location->name,
            'description' => $location->description,
        ]);
    }

    public function findInStory(int $storyId, LocationPublicId $publicId): ?LocationEntity
    {
        $location = Location::query()
            ->where('story_id', $storyId)
            ->where('public_id', $publicId->value)
            ->first();

        if ($location === null) {
            return null;
        }

        return new LocationEntity(
            id: $location->id,
            publicId: new LocationPublicId($location->public_id),
            storyId: $location->story_id,
            name: $location->name,
            description: $location->description,
        );
    }

    public function update(LocationEntity $location): void
    {
        Location::query()->whereKey($location->id)->update([
            'name' => $location->name,
            'description' => $location->description,
        ]);
    }
}
