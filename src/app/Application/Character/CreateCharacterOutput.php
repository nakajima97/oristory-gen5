<?php

namespace App\Application\Character;

readonly class CreateCharacterOutput
{
    public function __construct(
        public string $characterPublicId,
    ) {}
}
