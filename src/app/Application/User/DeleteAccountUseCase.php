<?php

namespace App\Application\User;

interface DeleteAccountUseCase
{
    public function execute(DeleteAccountInput $input): void;
}
