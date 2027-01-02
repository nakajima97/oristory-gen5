<?php

namespace Database\Factories;

use App\Models\Line;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Line>
 */
class LineFactory extends Factory
{
    protected $model = Line::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'public_id' => Str::random(21),
            'story_id' => StoryFactory::new(),
            'summary' => fake()->realText(20),
            'detail' => fake()->realText(200),
            'sort_order' => 1,
        ];
    }

    public function summaryOnly(): static
    {
        return $this->state(['detail' => null]);
    }
}
