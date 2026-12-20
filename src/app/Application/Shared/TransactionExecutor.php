<?php

namespace App\Application\Shared;

use Closure;

interface TransactionExecutor
{
    /**
     * @template T
     *
     * @param  Closure(): T  $callback
     * @return T
     */
    public function run(Closure $callback): mixed;
}
