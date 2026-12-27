<?php

namespace Database\Factories;

use App\Models\Era;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Era>
 */
class EraFactory extends Factory
{
    protected $model = Era::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'story_id' => StoryFactory::new(),
            'description' => fake()->realText(200),
        ];
    }
}
