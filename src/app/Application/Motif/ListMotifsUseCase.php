<?php

namespace App\Application\Motif;

use App\Domain\Story\StoryNotFoundException;

interface ListMotifsUseCase
{
    /**
     * @throws StoryNotFoundException
     */
    public function execute(ListMotifsInput $input): ListMotifsOutput;
}
