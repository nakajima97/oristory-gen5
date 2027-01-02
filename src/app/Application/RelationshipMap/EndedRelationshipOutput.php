<?php

namespace App\Application\RelationshipMap;

readonly class EndedRelationshipOutput
{
    /**
     * @param  string  $label  選んだ位置が始まる前のラベル
     */
    public function __construct(
        public string $sourceName,
        public string $targetName,
        public string $label,
    ) {}
}
