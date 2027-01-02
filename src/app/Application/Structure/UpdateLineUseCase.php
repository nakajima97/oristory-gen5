<?php

namespace App\Application\Structure;

use App\Domain\Story\StoryNotFoundException;
use App\Domain\Structure\LineNotFoundException;

interface UpdateLineUseCase
{
    /**
     * @throws StoryNotFoundException
     * @throws LineNotFoundException
     */
    public function execute(UpdateLineInput $input): void;
}
