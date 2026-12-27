<?php

namespace App\Application\Theme;

use App\Domain\Story\StoryNotFoundException;

interface SaveThemeUseCase
{
    /**
     * @throws StoryNotFoundException
     */
    public function execute(SaveThemeInput $input): void;
}
