<?php

namespace App\Infrastructure\Location;

use App\Domain\Location\LocationPublicId;
use App\Domain\Location\LocationPublicIdGenerator;
use Illuminate\Support\Str;

class RandomLocationPublicIdGenerator implements LocationPublicIdGenerator
{
    public function generate(): LocationPublicId
    {
        return new LocationPublicId(Str::random(LocationPublicId::LENGTH));
    }
}
