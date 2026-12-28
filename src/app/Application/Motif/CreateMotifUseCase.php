<?php

namespace App\Application\Motif;

use App\Domain\Story\StoryNotFoundException;

interface CreateMotifUseCase
{
    /**
     * @throws StoryNotFoundException
     */
    public function execute(CreateMotifInput $input): void;
}
