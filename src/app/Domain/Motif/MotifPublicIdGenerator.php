<?php

namespace App\Domain\Motif;

interface MotifPublicIdGenerator
{
    public function generate(): MotifPublicId;
}
