<?php

namespace App\Application\Structure;

use App\Domain\Story\StoryNotFoundException;
use App\Domain\Structure\SequenceNotFoundException;

interface UpdateSequenceUseCase
{
    /**
     * @throws StoryNotFoundException
     * @throws SequenceNotFoundException
     */
    public function execute(UpdateSequenceInput $input): void;
}
