<?php

namespace App\Application\Term;

use App\Domain\Story\StoryNotFoundException;
use App\Domain\Term\TermNotFoundException;

interface UpdateTermUseCase
{
    /**
     * @throws StoryNotFoundException
     * @throws TermNotFoundException
     */
    public function execute(UpdateTermInput $input): void;
}
