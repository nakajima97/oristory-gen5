<?php

namespace App\Infrastructure\Motif;

use App\Domain\Motif\MotifPublicId;
use App\Domain\Motif\MotifPublicIdGenerator;
use Illuminate\Support\Str;

class RandomMotifPublicIdGenerator implements MotifPublicIdGenerator
{
    public function generate(): MotifPublicId
    {
        return new MotifPublicId(Str::random(MotifPublicId::LENGTH));
    }
}
