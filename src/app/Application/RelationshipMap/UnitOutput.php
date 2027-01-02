<?php

namespace App\Application\RelationshipMap;

readonly class UnitOutput
{
    /**
     * @param  int  $presenceChangeCount  中の単位の分は含まない
     * @param  int  $relationshipChangeCount  中の単位の分は含まない
     * @param  list<UnitOutput>  $children  時系列の順
     */
    public function __construct(
        public string $publicId,
        public string $summary,
        public int $presenceChangeCount,
        public int $relationshipChangeCount,
        public array $children,
    ) {}
}
