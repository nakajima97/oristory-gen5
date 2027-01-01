<?php

namespace App\Application\Character;

use App\Domain\Character\CharacterNotFoundException;
use App\Domain\Story\StoryNotFoundException;

interface UpdateCharacterUseCase
{
    /**
     * @throws StoryNotFoundException
     * @throws CharacterNotFoundException
     */
    public function execute(UpdateCharacterInput $input): void;
}
