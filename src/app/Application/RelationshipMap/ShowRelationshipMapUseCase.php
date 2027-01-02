<?php

namespace App\Application\RelationshipMap;

interface ShowRelationshipMapUseCase
{
    public function execute(ShowRelationshipMapInput $input): ShowRelationshipMapOutput;
}
