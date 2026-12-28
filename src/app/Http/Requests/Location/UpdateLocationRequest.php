<?php

namespace App\Http\Requests\Location;

use App\Application\Location\UpdateLocationInput;

class UpdateLocationRequest extends LocationRequest
{
    public function toInput(string $storyPublicId, string $locationPublicId): UpdateLocationInput
    {
        return new UpdateLocationInput(
            userId: $this->userId(),
            storyPublicId: $storyPublicId,
            locationPublicId: $locationPublicId,
            name: $this->name(),
            description: $this->description(),
        );
    }
}
