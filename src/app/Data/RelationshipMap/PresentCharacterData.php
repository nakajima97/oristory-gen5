<?php

namespace App\Data\RelationshipMap;

use Spatie\LaravelData\Data;

class PresentCharacterData extends Data
{
    public function __construct(
        public string $publicId,
        public string $name,
        /** 選んだ位置が始まる前には登場していなかったか */
        public bool $enteredHere,
    ) {}
}
