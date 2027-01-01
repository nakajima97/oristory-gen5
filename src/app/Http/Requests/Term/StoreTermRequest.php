<?php

namespace App\Http\Requests\Term;

use App\Application\Term\CreateTermInput;

class StoreTermRequest extends TermRequest
{
    public function toInput(string $storyPublicId): CreateTermInput
    {
        return new CreateTermInput(
            userId: $this->userId(),
            storyPublicId: $storyPublicId,
            name: $this->termName(),
            reading: $this->termReading(),
            description: $this->termDescription(),
        );
    }
}
