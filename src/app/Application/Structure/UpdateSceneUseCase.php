<?php

namespace App\Application\Structure;

use App\Domain\Story\StoryNotFoundException;
use App\Domain\Structure\SceneNotFoundException;

interface UpdateSceneUseCase
{
    /**
     * @throws StoryNotFoundException
     * @throws SceneNotFoundException
     */
    public function execute(UpdateSceneInput $input): void;
}
