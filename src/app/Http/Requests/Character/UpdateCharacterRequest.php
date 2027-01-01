<?php

namespace App\Http\Requests\Character;

use App\Application\Character\UpdateCharacterInput;

class UpdateCharacterRequest extends CharacterRequest
{
    public function toInput(string $storyPublicId, string $characterPublicId): UpdateCharacterInput
    {
        return new UpdateCharacterInput(
            userId: $this->userId(),
            storyPublicId: $storyPublicId,
            characterPublicId: $characterPublicId,
            profile: $this->profile(),
        );
    }
}
