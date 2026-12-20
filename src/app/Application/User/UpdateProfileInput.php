<?php

namespace App\Application\User;

final readonly class UpdateProfileInput
{
    public function __construct(
        public int $userId,
        public string $name,
        public string $email,
    ) {}
}
