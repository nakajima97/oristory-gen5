<?php

namespace App\Http\Requests\Reference;

use App\Application\Reference\CreateReferenceInput;

class StoreReferenceRequest extends ReferenceRequest
{
    public function toInput(string $storyPublicId): CreateReferenceInput
    {
        return new CreateReferenceInput(
            userId: $this->userId(),
            storyPublicId: $storyPublicId,
            title: $this->referenceTitle(),
            author: $this->referenceAuthor(),
            source: $this->referenceSource(),
            memo: $this->referenceMemo(),
        );
    }
}
