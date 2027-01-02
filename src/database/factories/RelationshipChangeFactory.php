<?php

namespace Database\Factories;

use App\Models\Character;
use App\Models\RelationshipChange;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * 位置を指定しなければ、物語の始まりの記録になる
 *
 * @extends Factory<RelationshipChange>
 */
class RelationshipChangeFactory extends Factory
{
    protected $model = RelationshipChange::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'public_id' => Str::random(21),
            'source_character_id' => CharacterFactory::new(),
            // 関係元・関係先と同じ作品でないと、外部キー制約のエラーになる
            'story_id' => fn (array $attributes): int => Character::query()->findOrFail($attributes['source_character_id'])->story_id,
            'target_character_id' => fn (array $attributes): CharacterFactory => CharacterFactory::new()->state(['story_id' => $attributes['story_id']]),
            'label' => fake()->randomElement(['友情', '信頼', '反発', '憧れ']),
        ];
    }

    public function end(): static
    {
        return $this->state(['label' => null]);
    }
}
