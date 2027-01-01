<?php

namespace App\Infrastructure\Reference;

use App\Domain\Reference\ReferencePublicId;
use App\Domain\Reference\ReferencePublicIdGenerator;
use Illuminate\Support\Str;

class RandomReferencePublicIdGenerator implements ReferencePublicIdGenerator
{
    public function generate(): ReferencePublicId
    {
        return new ReferencePublicId(Str::random(ReferencePublicId::LENGTH));
    }
}
