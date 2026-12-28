<?php

namespace App\Http\Requests\Motif;

use App\Application\Motif\CreateMotifInput;

class StoreMotifRequest extends MotifRequest
{
    public function toInput(string $storyPublicId): CreateMotifInput
    {
        return new CreateMotifInput(
            userId: $this->userId(),
            storyPublicId: $storyPublicId,
            name: $this->motifName(),
            description: $this->motifDescription(),
        );
    }
}
