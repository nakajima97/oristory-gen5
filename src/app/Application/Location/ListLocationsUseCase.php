<?php

namespace App\Application\Location;

use App\Domain\Story\StoryNotFoundException;

interface ListLocationsUseCase
{
    /**
     * @throws StoryNotFoundException
     */
    public function execute(ListLocationsInput $input): ListLocationsOutput;
}
