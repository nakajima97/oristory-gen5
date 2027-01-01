<?php

namespace App\Application\Character;

use App\Domain\Character\CharacterNotFoundException;
use App\Domain\Story\StoryNotFoundException;

interface ShowCharacterUseCase
{
    /**
     * @throws StoryNotFoundException
     * @throws CharacterNotFoundException
     */
    public function execute(ShowCharacterInput $input): ShowCharacterOutput;
}
