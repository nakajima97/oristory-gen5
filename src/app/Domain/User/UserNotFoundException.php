<?php

namespace App\Domain\User;

use RuntimeException;

final class UserNotFoundException extends RuntimeException
{
    public static function withId(UserId $id): self
    {
        return new self("User {$id->value} was not found.");
    }
}
