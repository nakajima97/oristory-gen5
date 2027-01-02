<?php

namespace App\Http\Requests\Structure;

use App\Application\Structure\UpdateSceneInput;

class UpdateSceneRequest extends StructureUnitRequest
{
    public function toInput(string $storyPublicId, string $scenePublicId): UpdateSceneInput
    {
        return new UpdateSceneInput(
            userId: $this->userId(),
            storyPublicId: $storyPublicId,
            scenePublicId: $scenePublicId,
            summary: $this->unitSummary(),
            detail: $this->unitDetail(),
        );
    }
}
