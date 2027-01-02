<?php

namespace App\Http\Requests\Structure;

use App\Application\Structure\CreateSequenceInput;

class StoreSequenceRequest extends StructureUnitRequest
{
    public function toInput(string $storyPublicId, string $linePublicId): CreateSequenceInput
    {
        return new CreateSequenceInput(
            userId: $this->userId(),
            storyPublicId: $storyPublicId,
            linePublicId: $linePublicId,
            summary: $this->unitSummary(),
            detail: $this->unitDetail(),
        );
    }
}
