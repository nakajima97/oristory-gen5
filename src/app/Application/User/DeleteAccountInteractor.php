<?php

namespace App\Application\User;

use App\Application\Shared\TransactionExecutor;
use App\Domain\User\UserId;
use App\Domain\User\UserRepository;

final readonly class DeleteAccountInteractor implements DeleteAccountUseCase
{
    public function __construct(
        private UserRepository $users,
        private TransactionExecutor $transaction,
    ) {}

    public function execute(DeleteAccountInput $input): void
    {
        $id = new UserId($input->userId);

        $this->transaction->run(fn () => $this->users->delete($id));
    }
}
