<?php

namespace App\Application\Structure;

interface StructureQueryService
{
    /**
     * @return list<LineOutput> 時系列の順
     */
    public function findLinesByStoryId(int $storyId): array;
}
