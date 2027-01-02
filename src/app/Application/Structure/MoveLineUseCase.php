<?php

namespace App\Application\Structure;

use App\Domain\Story\StoryNotFoundException;
use App\Domain\Structure\LineNotFoundException;

interface MoveLineUseCase
{
    /**
     * @throws StoryNotFoundException
     * @throws LineNotFoundException
     */
    public function execute(MoveLineInput $input): void;
}
