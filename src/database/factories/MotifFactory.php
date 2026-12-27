<?php

namespace Database\Factories;

use App\Models\Motif;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Motif>
 */
class MotifFactory extends Factory
{
    protected $model = Motif::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'public_id' => Str::random(21),
            'story_id' => StoryFactory::new(),
            'name' => fake()->realText(20),
            'description' => fake()->realText(200),
        ];
    }
}
