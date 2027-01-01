<?php

namespace App\Domain\Character;

interface CharacterPublicIdGenerator
{
    public function generate(): CharacterPublicId;
}
