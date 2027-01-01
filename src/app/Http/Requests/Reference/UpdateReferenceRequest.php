<?php

namespace App\Http\Requests\Reference;

use App\Application\Reference\UpdateReferenceInput;

class UpdateReferenceRequest extends ReferenceRequest
{
    public function toInput(string $storyPublicId, string $referencePublicId): UpdateReferenceInput
    {
        return new UpdateReferenceInput(
            userId: $this->userId(),
            storyPublicId: $storyPublicId,
            referencePublicId: $referencePublicId,
            title: $this->referenceTitle(),
            author: $this->referenceAuthor(),
            source: $this->referenceSource(),
            memo: $this->referenceMemo(),
        );
    }
}
