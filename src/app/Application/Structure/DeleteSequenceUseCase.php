<?php

namespace App\Application\Structure;

use App\Domain\Story\StoryNotFoundException;
use App\Domain\Structure\SequenceNotFoundException;

interface DeleteSequenceUseCase
{
    /**
     * @throws StoryNotFoundException
     * @throws SequenceNotFoundException
     */
    public function execute(DeleteSequenceInput $input): void;
}
