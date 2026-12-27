<?php

namespace App\Application\Era;

use App\Domain\Story\StoryNotFoundException;

interface ShowEraUseCase
{
    /**
     * @throws StoryNotFoundException
     */
    public function execute(ShowEraInput $input): ShowEraOutput;
}
