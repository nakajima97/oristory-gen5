<?php

namespace App\Application\Structure;

use App\Domain\Story\StoryNotFoundException;
use App\Domain\Structure\LineNotFoundException;

interface DeleteLineUseCase
{
    /**
     * @throws StoryNotFoundException
     * @throws LineNotFoundException
     */
    public function execute(DeleteLineInput $input): void;
}
