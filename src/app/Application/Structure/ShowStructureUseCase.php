<?php

namespace App\Application\Structure;

use App\Domain\Story\StoryNotFoundException;

interface ShowStructureUseCase
{
    /**
     * @throws StoryNotFoundException
     */
    public function execute(ShowStructureInput $input): ShowStructureOutput;
}
