<?php

namespace App\Http\Requests\Location;

use App\Application\Location\CreateLocationInput;

class StoreLocationRequest extends LocationRequest
{
    public function toInput(string $storyPublicId): CreateLocationInput
    {
        return new CreateLocationInput(
            userId: $this->userId(),
            storyPublicId: $storyPublicId,
            name: $this->name(),
            description: $this->description(),
        );
    }
}
