<?php

namespace App\Domain\RelationshipMap;

interface TimelineRepository
{
    public function findByStoryId(int $storyId): Timeline;
}
