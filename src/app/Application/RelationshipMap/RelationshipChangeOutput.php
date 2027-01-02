<?php

namespace App\Application\RelationshipMap;

readonly class RelationshipChangeOutput
{
    /**
     * @param  string|null  $label  関係の終わりなら null
     * @param  list<string>  $absentCharacterNames  関係元、関係先の順
     */
    public function __construct(
        public string $publicId,
        public string $sourceName,
        public string $targetName,
        public ?string $label,
        public bool $isEffective,
        public ?RelationshipOverrideOutput $overriddenBy,
        public array $absentCharacterNames,
    ) {}
}
