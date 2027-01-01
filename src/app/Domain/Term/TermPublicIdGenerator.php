<?php

namespace App\Domain\Term;

interface TermPublicIdGenerator
{
    public function generate(): TermPublicId;
}
