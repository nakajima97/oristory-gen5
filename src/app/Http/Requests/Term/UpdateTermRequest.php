<?php

namespace App\Http\Requests\Term;

use App\Application\Term\UpdateTermInput;

class UpdateTermRequest extends TermRequest
{
    public function toInput(string $storyPublicId, string $termPublicId): UpdateTermInput
    {
        return new UpdateTermInput(
            userId: $this->userId(),
            storyPublicId: $storyPublicId,
            termPublicId: $termPublicId,
            name: $this->termName(),
            reading: $this->termReading(),
            description: $this->termDescription(),
        );
    }
}
