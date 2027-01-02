<?php

namespace App\Application\Structure;

use App\Domain\Story\StoryNotFoundException;
use App\Domain\Structure\SequenceNotFoundException;

interface CreateSceneUseCase
{
    /**
     * @throws StoryNotFoundException
     * @throws SequenceNotFoundException
     */
    public function execute(CreateSceneInput $input): void;
}
