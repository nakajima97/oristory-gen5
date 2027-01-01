<?php

namespace App\Application\Term;

use App\Domain\Story\StoryNotFoundException;
use App\Domain\Term\TermNotFoundException;

interface DeleteTermUseCase
{
    /**
     * @throws StoryNotFoundException
     * @throws TermNotFoundException
     */
    public function execute(DeleteTermInput $input): void;
}
