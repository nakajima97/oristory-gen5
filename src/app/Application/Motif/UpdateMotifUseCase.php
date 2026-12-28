<?php

namespace App\Application\Motif;

use App\Domain\Motif\MotifNotFoundException;
use App\Domain\Story\StoryNotFoundException;

interface UpdateMotifUseCase
{
    /**
     * @throws StoryNotFoundException
     * @throws MotifNotFoundException
     */
    public function execute(UpdateMotifInput $input): void;
}
