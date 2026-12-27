<?php

namespace App\Application\Theme;

use App\Domain\Story\StoryNotFoundException;

interface ShowThemeUseCase
{
    /**
     * @throws StoryNotFoundException
     */
    public function execute(ShowThemeInput $input): ShowThemeOutput;
}
