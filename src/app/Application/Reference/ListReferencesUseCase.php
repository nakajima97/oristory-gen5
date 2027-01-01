<?php

namespace App\Application\Reference;

use App\Domain\Story\StoryNotFoundException;

interface ListReferencesUseCase
{
    /**
     * @throws StoryNotFoundException
     */
    public function execute(ListReferencesInput $input): ListReferencesOutput;
}
