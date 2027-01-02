<?php

namespace App\Data\RelationshipMap;

use Spatie\LaravelData\Data;

class RelationshipMapSceneData extends Data
{
    public function __construct(
        public string $publicId,
        public string $summary,
        /** このシーンに記録した登場・退場の件数 */
        public int $presenceChangeCount,
        /** このシーンに記録した関係の変化の件数 */
        public int $relationshipChangeCount,
    ) {}
}
