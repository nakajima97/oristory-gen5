<?php

namespace App\Application\RelationshipMap;

interface RecordPresenceChangesUseCase
{
    public function execute(RecordPresenceChangesInput $input): void;
}
