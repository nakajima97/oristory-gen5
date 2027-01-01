<?php

namespace App\Application\Reference;

use App\Domain\Story\StoryNotFoundException;

interface CreateReferenceUseCase
{
    /**
     * @throws StoryNotFoundException
     */
    public function execute(CreateReferenceInput $input): void;
}
