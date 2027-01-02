<?php

namespace App\Application\RelationshipMap;

interface DeletePresenceChangeUseCase
{
    public function execute(DeletePresenceChangeInput $input): DeletePresenceChangeOutput;
}
