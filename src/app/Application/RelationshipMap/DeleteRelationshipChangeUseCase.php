<?php

namespace App\Application\RelationshipMap;

interface DeleteRelationshipChangeUseCase
{
    public function execute(DeleteRelationshipChangeInput $input): DeleteRelationshipChangeOutput;
}
