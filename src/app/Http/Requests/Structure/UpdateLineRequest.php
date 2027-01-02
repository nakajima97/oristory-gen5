<?php

namespace App\Http\Requests\Structure;

use App\Application\Structure\UpdateLineInput;

class UpdateLineRequest extends StructureUnitRequest
{
    public function toInput(string $storyPublicId, string $linePublicId): UpdateLineInput
    {
        return new UpdateLineInput(
            userId: $this->userId(),
            storyPublicId: $storyPublicId,
            linePublicId: $linePublicId,
            summary: $this->unitSummary(),
            detail: $this->unitDetail(),
        );
    }
}
