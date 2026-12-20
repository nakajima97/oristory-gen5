<?php

namespace App\Providers;

use App\Application\Shared\TransactionExecutor;
use App\Application\User\DeleteAccountInteractor;
use App\Application\User\DeleteAccountUseCase;
use App\Application\User\UpdateProfileInteractor;
use App\Application\User\UpdateProfileUseCase;
use App\Domain\User\UserRepository;
use App\Infrastructure\Shared\LaravelTransactionExecutor;
use App\Infrastructure\User\EloquentUserRepository;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * @var array<class-string, class-string>
     */
    public array $bindings = [
        TransactionExecutor::class => LaravelTransactionExecutor::class,
        UserRepository::class => EloquentUserRepository::class,
        UpdateProfileUseCase::class => UpdateProfileInteractor::class,
        DeleteAccountUseCase::class => DeleteAccountInteractor::class,
    ];

    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }
}
