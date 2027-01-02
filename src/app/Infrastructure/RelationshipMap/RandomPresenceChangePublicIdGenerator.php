<?php

namespace App\Infrastructure\RelationshipMap;

use App\Domain\RelationshipMap\PresenceChangePublicId;
use App\Domain\RelationshipMap\PresenceChangePublicIdGenerator;
use Illuminate\Support\Str;

class RandomPresenceChangePublicIdGenerator implements PresenceChangePublicIdGenerator
{
    public function generate(): PresenceChangePublicId
    {
        return new PresenceChangePublicId(Str::random(PresenceChangePublicId::LENGTH));
    }
}
