<?php

namespace App\Application\Story;

use App\Domain\Story\StoryNotFoundException;

interface ShowStoryUseCase
{
    /**
     * @throws StoryNotFoundException
     */
    public function execute(ShowStoryInput $input): ShowStoryOutput;
}
