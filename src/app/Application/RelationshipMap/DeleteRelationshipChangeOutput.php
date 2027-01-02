<?php

namespace App\Application\RelationshipMap;

readonly class DeleteRelationshipChangeOutput
{
    /**
     * @param  string  $position  消した記録のあった位置
     */
    public function __construct(public string $position) {}
}
