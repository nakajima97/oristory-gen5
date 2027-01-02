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
     */
    public function __construct(
        public string $storyPublicId,
        public string $storyTitle,
        public array $lines,
        public int $startPresenceChangeCount,
        public PositionOutput $selected,
        public array $presentCharacters,
        public array $absentCharacters,
        public array $exitedCharacters,
        public array $presenceChanges,
    ) {}
}
