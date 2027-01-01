<?php

namespace Database\Factories;

use App\Models\Term;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Term>
 */
class TermFactory extends Factory
{
    protected $model = Term::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'public_id' => Str::random(21),
            'story_id' => StoryFactory::new(),
            'name' => fake()->realText(20),
            'reading' => fake()->realText(20),
            'description' => fake()->realText(200),
        ];
    }

    public function nameOnly(): static
    {
        return $this->state([
            'reading' => null,
            'description' => null,
        ]);
    }
}
