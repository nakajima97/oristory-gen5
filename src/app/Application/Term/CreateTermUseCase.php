<?php

namespace App\Application\Term;

use App\Domain\Story\StoryNotFoundException;

interface CreateTermUseCase
{
    /**
     * @throws StoryNotFoundException
     */
    public function execute(CreateTermInput $input): void;
}
