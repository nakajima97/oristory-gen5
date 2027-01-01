<?php

namespace App\Application\Term;

use App\Domain\Story\StoryNotFoundException;

interface ListTermsUseCase
{
    /**
     * @throws StoryNotFoundException
     */
    public function execute(ListTermsInput $input): ListTermsOutput;
}
