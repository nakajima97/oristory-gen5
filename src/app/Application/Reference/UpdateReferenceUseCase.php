<?php

namespace App\Application\Reference;

use App\Domain\Reference\ReferenceNotFoundException;
use App\Domain\Story\StoryNotFoundException;

interface UpdateReferenceUseCase
{
    /**
     * @throws StoryNotFoundException
     * @throws ReferenceNotFoundException
     */
    public function execute(UpdateReferenceInput $input): void;
}
