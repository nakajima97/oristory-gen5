<?php

namespace App\Application\User;

interface UpdateProfileUseCase
{
    public function execute(UpdateProfileInput $input): void;
}
