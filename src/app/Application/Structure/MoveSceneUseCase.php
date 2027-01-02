<?php

namespace App\Application\Structure;

use App\Domain\Story\StoryNotFoundException;
use App\Domain\Structure\SceneNotFoundException;
use App\Domain\Structure\SequenceNotFoundException;

interface MoveSceneUseCase
{
    /**
     * @throws StoryNotFoundException
     * @throws SequenceNotFoundException
     * @throws SceneNotFoundException
     */
    public function execute(MoveSceneInput $input): void;
}
