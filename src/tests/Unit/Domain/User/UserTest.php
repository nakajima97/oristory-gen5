<?php

use App\Domain\User\User;
use App\Domain\User\UserId;

function verifiedUser(): User
{
    return new User(
        id: new UserId(1),
        name: 'Before',
        email: 'before@example.com',
        emailVerifiedAt: new DateTimeImmutable('2026-01-01 00:00:00'),
    );
}

test('changing the email clears the email verification', function () {
    $user = verifiedUser()->changeProfile('After', 'after@example.com');

    expect($user->name)->toBe('After')
        ->and($user->email)->toBe('after@example.com')
        ->and($user->emailVerifiedAt)->toBeNull();
});

test('keeping the email keeps the email verification', function () {
    $before = verifiedUser();

    $user = $before->changeProfile('After', $before->email);

    expect($user->name)->toBe('After')
        ->and($user->emailVerifiedAt)->toEqual($before->emailVerifiedAt);
});
