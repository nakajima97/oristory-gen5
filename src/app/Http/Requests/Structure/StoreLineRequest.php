<?php

namespace App\Http\Requests\Structure;

use App\Application\Structure\CreateLineInput;

class StoreLineRequest extends StructureUnitRequest
{
    public function toInput(string $storyPublicId): CreateLineInput
    {
        return new CreateLineInput(
            userId: $this->userId(),
            storyPublicId: $storyPublicId,
            summary: $this->unitSummary(),
            detail: $this->unitDetail(),
        );
    }
}
