<?php

namespace App\Application\Era;

use App\Domain\Story\StoryNotFoundException;

interface SaveEraUseCase
{
    /**
     * @throws StoryNotFoundException
     */
    public function execute(SaveEraInput $input): void;
}
