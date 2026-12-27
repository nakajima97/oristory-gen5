<?php

namespace App\Application\Location;

use App\Domain\Story\StoryNotFoundException;

interface CreateLocationUseCase
{
    /**
     * @throws StoryNotFoundException
     */
    public function execute(CreateLocationInput $input): void;
}
