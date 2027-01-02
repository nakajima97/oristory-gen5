<?php

namespace App\Data\RelationshipMap;

use Spatie\LaravelData\Data;

class RelationshipMapShowPageData extends Data
{
    /**
     * @param  array<int, RelationshipMapLineData>  $lines  時系列の順
     * @param  array<int, PresentCharacterData>  $presentCharacters  選んだ位置の終わりの時点で登場している人物。登録順
     * @param  array<int, RelationshipMapCharacterData>  $absentCharacters  選んだ位置の終わりの時点で登場していない人物。登録順
     * @param  array<int, RelationshipMapCharacterData>  $exitedCharacters  absentCharacters のうち、選んだ位置が始まる前には登場していた人物。登録順
     * @param  array<int, PresenceChangeData>  $presenceChanges  選んだ位置に記録した登場・退場。記録順。中の単位の分は含まない
     * @param  array<int, RelationshipData>  $relationships  選んだ位置の終わりの時点で、登場している人物どうしの関係。関係元の登録順、同じなら関係先の登録順
     * @param  array<int, EndedRelationshipData>  $endedRelationships  選んだ位置が始まる前にはあり、終わりの時点ではない関係。登場していない人物の関係も含む。並びは relationships と同じ
     * @param  array<int, RelationshipChangeData>  $relationshipChanges  選んだ位置に記録した関係の変化。記録順。中の単位の分は含まない
     */
    public function __construct(
        public RelationshipMapStoryData $story,
        public array $lines,
        /** 物語の始まりに記録した登場・退場の件数 */
        public int $startPresenceChangeCount,
        /** 物語の始まりに記録した関係の変化の件数 */
        public int $startRelationshipChangeCount,
        public RelationshipMapPositionData $selected,
        public array $presentCharacters,
        public array $absentCharacters,
        public array $exitedCharacters,
        public array $presenceChanges,
        public array $relationships,
        /** 選んだ位置の終わりの時点で続いているが、登場していない人物がいるので図に出ない関係の件数 */
        public int $hiddenRelationshipCount,
        public array $endedRelationships,
        public array $relationshipChanges,
    ) {}
}
