<?php

namespace App\Application\Character;

use App\Domain\Story\StoryNotFoundException;

interface CreateCharacterUseCase
{
    /**
     * @throws StoryNotFoundException
     */
    public function execute(CreateCharacterInput $input): CreateCharacterOutput;
}
