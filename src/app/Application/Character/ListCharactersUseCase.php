<?php

namespace App\Application\Character;

use App\Domain\Story\StoryNotFoundException;

interface ListCharactersUseCase
{
    /**
     * @throws StoryNotFoundException
     */
    public function execute(ListCharactersInput $input): ListCharactersOutput;
}
