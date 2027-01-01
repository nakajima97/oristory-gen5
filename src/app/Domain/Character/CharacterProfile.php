<?php

namespace App\Domain\Character;

/** 書き手が記録する登場人物の設定。名前以外の項目は、未記入なら null */
readonly class CharacterProfile
{
    public function __construct(
        public string $name,
        public ?string $ageAndAppearance,
        public ?string $personality,
        public ?string $goal,
        public ?string $motivation,
        public ?string $flaw,
        public ?string $secret,
        public ?string $backstory,
        public ?string $speechStyle,
        public ?string $memo,
    ) {}
}
