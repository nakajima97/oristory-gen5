<?php

namespace App\Data\Structure;

use Spatie\LaravelData\Data;

class SceneData extends Data
{
    public function __construct(
        public string $publicId,
        public string $summary,
        /** 未記入なら null */
        public ?string $detail,
        /** このシーンに記録した登場・退場の件数 */
        public int $presenceChangeCount,
        /** このシーンに記録した関係の変化の件数 */
        public int $relationshipChangeCount,
    ) {}
}
