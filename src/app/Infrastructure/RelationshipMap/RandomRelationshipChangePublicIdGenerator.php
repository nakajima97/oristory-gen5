<?php

namespace App\Infrastructure\RelationshipMap;

use App\Domain\RelationshipMap\RelationshipChangePublicId;
use App\Domain\RelationshipMap\RelationshipChangePublicIdGenerator;
use Illuminate\Support\Str;

class RandomRelationshipChangePublicIdGenerator implements RelationshipChangePublicIdGenerator
{
    public function generate(): RelationshipChangePublicId
    {
        return new RelationshipChangePublicId(Str::random(RelationshipChangePublicId::LENGTH));
    }
}
