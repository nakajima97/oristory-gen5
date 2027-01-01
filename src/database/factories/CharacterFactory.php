<?php

namespace Database\Factories;

use App\Models\Character;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Character>
 */
class CharacterFactory extends Factory
{
    protected $model = Character::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'public_id' => Str::random(21),
            'story_id' => StoryFactory::new(),
            'name' => fake()->realText(20),
            'age_and_appearance' => fake()->realText(200),
            'personality' => fake()->realText(200),
            'goal' => fake()->realText(100),
            'motivation' => fake()->realText(100),
            'flaw' => fake()->realText(100),
            'secret' => fake()->realText(100),
            'backstory' => fake()->realText(200),
            'speech_style' => fake()->realText(100),
            'memo' => fake()->realText(100),
        ];
    }

    public function nameOnly(): static
    {
        return $this->state([
            'age_and_appearance' => null,
            'personality' => null,
            'goal' => null,
            'motivation' => null,
            'flaw' => null,
            'secret' => null,
            'backstory' => null,
            'speech_style' => null,
            'memo' => null,
        ]);
    }
}
