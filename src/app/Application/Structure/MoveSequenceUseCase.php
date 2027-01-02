<?php

namespace App\Application\Structure;

use App\Domain\Story\StoryNotFoundException;
use App\Domain\Structure\LineNotFoundException;
use App\Domain\Structure\SequenceNotFoundException;

interface MoveSequenceUseCase
{
    /**
     * @throws StoryNotFoundException
     * @throws LineNotFoundException
     * @throws SequenceNotFoundException
     */
    public function execute(MoveSequenceInput $input): void;
}
