<?php

namespace App\Http\Requests\Structure;

use App\Application\Structure\UpdateSequenceInput;

class UpdateSequenceRequest extends StructureUnitRequest
{
    public function toInput(string $storyPublicId, string $sequencePublicId): UpdateSequenceInput
    {
        return new UpdateSequenceInput(
            userId: $this->userId(),
            storyPublicId: $storyPublicId,
            sequencePublicId: $sequencePublicId,
            summary: $this->unitSummary(),
            detail: $this->unitDetail(),
        );
    }
}
