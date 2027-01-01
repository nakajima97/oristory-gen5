<?php

namespace App\Domain\Reference;

interface ReferencePublicIdGenerator
{
    public function generate(): ReferencePublicId;
}
