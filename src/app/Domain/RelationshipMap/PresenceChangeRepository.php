<?php

namespace App\Domain\RelationshipMap;

interface PresenceChangeRepository
{
    public function findTimeline(int $storyId): PresenceTimeline;

    /**
     * 別の作品の記録は返さない
     */
    public function findInStory(int $storyId, PresenceChangePublicId $publicId): ?PresenceChange;

    public function add(NewPresenceChange $change): void;

    public function delete(int $id): void;
}
