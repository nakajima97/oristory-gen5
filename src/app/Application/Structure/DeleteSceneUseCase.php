<?php

namespace App\Application\Structure;

use App\Domain\Story\StoryNotFoundException;
use App\Domain\Structure\SceneNotFoundException;

interface DeleteSceneUseCase
{
    /**
     * @throws StoryNotFoundException
     * @throws SceneNotFoundException
     */
    public function execute(DeleteSceneInput $input): void;
}
