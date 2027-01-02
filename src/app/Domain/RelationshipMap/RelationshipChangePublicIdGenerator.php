<?php

namespace App\Domain\RelationshipMap;

interface RelationshipChangePublicIdGenerator
{
    public function generate(): RelationshipChangePublicId;
}
