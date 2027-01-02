<?php

namespace App\Application\RelationshipMap;

readonly class RecordPresenceChangesInput
{
    /**
     * @param  'entrance'|'exit'  $type
     * @param  list<string>  $characterPublicIds
     */
    public function __construct(
        public int $userId,
        public string $storyPublicId,
        public string $position,
        public string $type,
        public array $characterPublicIds,
    ) {}
}
