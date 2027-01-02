<?php

namespace App\Application\Story;

use App\Domain\Story\StoryNotFoundException;

interface UpdateStoryUseCase
{
    /**
     * @throws StoryNotFoundException
     */
    public function execute(UpdateStoryInput $input): void;
}
