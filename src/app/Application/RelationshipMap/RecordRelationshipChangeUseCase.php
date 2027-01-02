<?php

namespace App\Application\RelationshipMap;

interface RecordRelationshipChangeUseCase
{
    public function execute(RecordRelationshipChangeInput $input): void;
}
