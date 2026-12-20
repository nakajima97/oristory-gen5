<?php

namespace App\Application\User;

final readonly class DeleteAccountInput
{
    public function __construct(public int $userId) {}
}
