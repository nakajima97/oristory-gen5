<?php

namespace App\Http\Requests\Character;

use App\Application\Character\CreateCharacterInput;

class StoreCharacterRequest extends CharacterRequest
{
    public function toInput(string $storyPublicId): CreateCharacterInput
    {
        return new CreateCharacterInput(
            userId: $this->userId(),
            storyPublicId: $storyPublicId,
            profile: $this->profile(),
        );
    }
}
