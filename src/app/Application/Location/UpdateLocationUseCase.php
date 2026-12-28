<?php

namespace App\Application\Location;

use App\Domain\Location\LocationNotFoundException;
use App\Domain\Story\StoryNotFoundException;

interface UpdateLocationUseCase
{
    /**
     * @throws StoryNotFoundException
     * @throws LocationNotFoundException
     */
    public function execute(UpdateLocationInput $input): void;
}
