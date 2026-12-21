<?php

namespace App\Application\Story;

interface CreateStoryUseCase
{
    public function execute(CreateStoryInput $input): void;
}
