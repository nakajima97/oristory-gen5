<?php

namespace App\Domain\RelationshipMap;

interface PresenceChangePublicIdGenerator
{
    public function generate(): PresenceChangePublicId;
}
