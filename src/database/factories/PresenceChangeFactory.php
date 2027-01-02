<?php

namespace Database\Factories;

use App\Models\Character;
use App\Models\PresenceChange;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * 位置を指定しなければ、物語の始まりの記録になる
 *
 * @extends Factory<PresenceChange>
 */
class PresenceChangeFactory extends Factory
{
    protected $model = PresenceChange::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'public_id' => Str::random(21),
            'character_id' => CharacterFactory::new(),
            // 人物と同じ作品でないと、外部キー制約のエラーになる
            'story_id' => fn (array $attributes): int => Character::query()->findOrFail($attributes['character_id'])->story_id,
            'type' => 'entrance',
        ];
    }

    public function exit(): static
    {
        return $this->state(['type' => 'exit']);
    }
}
