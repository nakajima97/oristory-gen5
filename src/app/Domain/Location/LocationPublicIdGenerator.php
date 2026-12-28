<?php

namespace App\Domain\Location;

interface LocationPublicIdGenerator
{
    public function generate(): LocationPublicId;
}
