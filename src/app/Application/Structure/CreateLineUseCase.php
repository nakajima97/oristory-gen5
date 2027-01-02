<?php

namespace App\Application\Structure;

use App\Domain\Story\StoryNotFoundException;

interface CreateLineUseCase
{
    /**
     * @throws StoryNotFoundException
     */
    public function execute(CreateLineInput $input): void;
}
