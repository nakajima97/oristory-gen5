<?php

namespace Database\Factories;

use App\Models\Reference;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Reference>
 */
class ReferenceFactory extends Factory
{
    protected $model = Reference::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'public_id' => Str::random(21),
            'story_id' => StoryFactory::new(),
            'title' => fake()->realText(20),
            'author' => fake()->name(),
            'source' => fake()->company()."\nhttps://example.com/".Str::random(8),
            'memo' => fake()->realText(200),
        ];
    }

    public function titleOnly(): static
    {
        return $this->state([
            'author' => null,
            'source' => null,
            'memo' => null,
        ]);
    }
}
