<?php

namespace App\Http\Requests\Structure;

use App\Application\Structure\CreateSceneInput;

class StoreSceneRequest extends StructureUnitRequest
{
    public function toInput(string $storyPublicId, string $sequencePublicId): CreateSceneInput
    {
        return new CreateSceneInput(
            userId: $this->userId(),
            storyPublicId: $storyPublicId,
            sequencePublicId: $sequencePublicId,
            summary: $this->unitSummary(),
            detail: $this->unitDetail(),
        );
    }
}
