<?php

namespace App\Application\Reference;

use App\Domain\Reference\ReferenceNotFoundException;
use App\Domain\Story\StoryNotFoundException;

interface DeleteReferenceUseCase
{
    /**
     * @throws StoryNotFoundException
     * @throws ReferenceNotFoundException
     */
    public function execute(DeleteReferenceInput $input): void;
}
