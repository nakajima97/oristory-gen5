<?php

namespace App\Application\RelationshipMap;

readonly class ShowRelationshipMapOutput
{
    /**
     * @param  list<UnitOutput>  $lines  時系列の順
     * @param  list<PresentCharacterOutput>  $presentCharacters  登録順
     * @param  list<MapCharacterOutput>  $absentCharacters  登録順
     * @param  list<MapCharacterOutput>  $exitedCharacters  登録順
     * @param  list<PresenceChangeOutput>  $presenceChanges  記録した順
     * @param  list<RelationshipOutput>  $relationships  登場している人物どうしの関係。関係元の登録順、同じなら関係先の登録順
     * @param  int  $hiddenRelationshipCount  続いているが、登場していない人物がいる関係の件数
     * @param  list<EndedRelationshipOutput>  $endedRelationships  関係元の登録順、同じなら関係先の登録順
     * @param  list<RelationshipChangeOutput>  $relationshipChanges  記録した順
     */
    public function __construct(
        public string $storyPublicId,
        public string $storyTitle,
        public array $lines,
        public int $startPresenceChangeCount,
        public int $startRelationshipChangeCount,
        public PositionOutput $selected,
        public array $presentCharacters,
        public array $absentCharacters,
        public array $exitedCharacters,
        public array $presenceChanges,
        public array $relationships,
        public int $hiddenRelationshipCount,
        public array $endedRelationships,
        public array $relationshipChanges,
    ) {}
}
