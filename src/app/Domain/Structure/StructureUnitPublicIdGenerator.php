<?php

namespace App\Domain\Structure;

interface StructureUnitPublicIdGenerator
{
    public function generate(): StructureUnitPublicId;
}
