<?php

namespace App\Domain\User;

use DateTimeImmutable;

final readonly class User
{
    public function __construct(
        public UserId $id,
        public string $name,
        public string $email,
        public ?DateTimeImmutable $emailVerifiedAt,
    ) {}

    public function changeProfile(string $name, string $email): self
    {
        $emailChanged = $email !== $this->email;

        return new self(
            id: $this->id,
            name: $name,
            email: $email,
            emailVerifiedAt: $emailChanged ? null : $this->emailVerifiedAt,
        );
    }
}
