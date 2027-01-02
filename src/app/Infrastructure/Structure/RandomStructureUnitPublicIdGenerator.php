<?php

namespace App\Infrastructure\Structure;

use App\Domain\Structure\StructureUnitPublicId;
use App\Domain\Structure\StructureUnitPublicIdGenerator;
use Illuminate\Support\Str;

class RandomStructureUnitPublicIdGenerator implements StructureUnitPublicIdGenerator
{
    public function generate(): StructureUnitPublicId
    {
        return new StructureUnitPublicId(Str::random(StructureUnitPublicId::LENGTH));
    }
}
