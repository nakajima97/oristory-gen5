<?php

namespace App\Http\Requests\Motif;

use App\Application\Motif\UpdateMotifInput;

class UpdateMotifRequest extends MotifRequest
{
    public function toInput(string $storyPublicId, string $motifPublicId): UpdateMotifInput
    {
        return new UpdateMotifInput(
            userId: $this->userId(),
            storyPublicId: $storyPublicId,
            motifPublicId: $motifPublicId,
            name: $this->motifName(),
            description: $this->motifDescription(),
        );
    }
}
