<?php

namespace App\Application\Motif;

use App\Domain\Motif\MotifNotFoundException;
use App\Domain\Story\StoryNotFoundException;

interface DeleteMotifUseCase
{
    /**
     * @throws StoryNotFoundException
     * @throws MotifNotFoundException
     */
    public function execute(DeleteMotifInput $input): void;
}
