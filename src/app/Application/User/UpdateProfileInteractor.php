<?php

namespace App\Application\User;

use App\Application\Shared\TransactionExecutor;
use App\Domain\User\UserId;
use App\Domain\User\UserNotFoundException;
use App\Domain\User\UserRepository;

final readonly class UpdateProfileInteractor implements UpdateProfileUseCase
{
    public function __construct(
        private UserRepository $users,
        private TransactionExecutor $transaction,
    ) {}

    public function execute(UpdateProfileInput $input): void
    {
        $id = new UserId($input->userId);

        $this->transaction->run(function () use ($id, $input): void {
            $user = $this->users->find($id) ?? throw UserNotFoundException::withId($id);

            $this->users->save($user->changeProfile($input->name, $input->email));
        });
    }
}
