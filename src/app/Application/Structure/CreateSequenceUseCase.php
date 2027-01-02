<?php

namespace App\Application\Structure;

use App\Domain\Story\StoryNotFoundException;
use App\Domain\Structure\LineNotFoundException;

interface CreateSequenceUseCase
{
    /**
     * @throws StoryNotFoundException
     * @throws LineNotFoundException
     */
    public function execute(CreateSequenceInput $input): void;
}
