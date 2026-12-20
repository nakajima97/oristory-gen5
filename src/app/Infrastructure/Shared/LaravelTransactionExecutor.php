<?php

namespace App\Infrastructure\Shared;

use App\Application\Shared\TransactionExecutor;
use Closure;
use Illuminate\Database\ConnectionInterface;

final readonly class LaravelTransactionExecutor implements TransactionExecutor
{
    public function __construct(private ConnectionInterface $connection) {}

    public function run(Closure $callback): mixed
    {
        return $this->connection->transaction($callback);
    }
}
