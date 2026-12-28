<?php

namespace App\Application\Location;

use App\Domain\Location\LocationNotFoundException;
use App\Domain\Story\StoryNotFoundException;

interface ShowLocationUseCase
{
    /**
     * @throws StoryNotFoundException
     * @throws LocationNotFoundException
     */
    public function execute(ShowLocationInput $input): ShowLocationOutput;
}
