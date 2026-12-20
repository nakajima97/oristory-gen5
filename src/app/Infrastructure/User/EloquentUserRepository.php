<?php

namespace App\Infrastructure\User;

use App\Domain\User\User;
use App\Domain\User\UserId;
use App\Domain\User\UserNotFoundException;
use App\Domain\User\UserRepository;
use App\Models\User as UserModel;
use Illuminate\Support\Carbon;

final class EloquentUserRepository implements UserRepository
{
    public function find(UserId $id): ?User
    {
        $model = UserModel::query()->find($id->value);

        return $model === null ? null : $this->toEntity($model);
    }

    public function save(User $user): void
    {
        $model = $this->findModel($user->id);

        $model->name = $user->name;
        $model->email = $user->email;
        $model->email_verified_at = $user->emailVerifiedAt === null
            ? null
            : Carbon::instance($user->emailVerifiedAt);

        $model->save();
    }

    public function delete(UserId $id): void
    {
        $this->findModel($id)->delete();
    }

    private function findModel(UserId $id): UserModel
    {
        return UserModel::query()->find($id->value) ?? throw UserNotFoundException::withId($id);
    }

    private function toEntity(UserModel $model): User
    {
        return new User(
            id: new UserId($model->id),
            name: $model->name,
            email: $model->email,
            emailVerifiedAt: $model->email_verified_at?->toDateTimeImmutable(),
        );
    }
}
