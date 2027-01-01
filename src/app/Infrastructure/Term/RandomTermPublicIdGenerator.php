<?php

namespace App\Infrastructure\Term;

use App\Domain\Term\TermPublicId;
use App\Domain\Term\TermPublicIdGenerator;
use Illuminate\Support\Str;

class RandomTermPublicIdGenerator implements TermPublicIdGenerator
{
    public function generate(): TermPublicId
    {
        return new TermPublicId(Str::random(TermPublicId::LENGTH));
    }
}
