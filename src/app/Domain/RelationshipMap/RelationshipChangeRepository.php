<?php

namespace App\Domain\RelationshipMap;

interface RelationshipChangeRepository
{
    /**
     * @return list<RelationshipChange> 記録した順
     */
    public function findByStoryId(int $storyId): array;

    /**
     * 別の作品の記録は返さない
     */
    public function findInStory(int $storyId, RelationshipChangePublicId $publicId): ?RelationshipChange;

    public function add(NewRelationshipChange $change): void;

    public function delete(int $id): void;
}
