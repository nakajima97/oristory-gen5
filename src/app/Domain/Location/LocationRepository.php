<?php

namespace App\Domain\Location;

interface LocationRepository
{
    public function add(NewLocation $location): void;

    /**
     * 別の作品に属する舞台は返さない
     */
    public function findInStory(int $storyId, LocationPublicId $publicId): ?Location;

    public function update(Location $location): void;
}
