<?php

namespace App\Infrastructure\Character;

use App\Domain\Character\CharacterPublicId;
use App\Domain\Character\CharacterPublicIdGenerator;
use Illuminate\Support\Str;

class RandomCharacterPublicIdGenerator implements CharacterPublicIdGenerator
{
    public function generate(): CharacterPublicId
    {
        return new CharacterPublicId(Str::random(CharacterPublicId::LENGTH));
    }
}
