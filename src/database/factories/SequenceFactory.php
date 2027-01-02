<?php

namespace Database\Factories;

use App\Models\Line;
use App\Models\Sequence;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Sequence>
 */
class SequenceFactory extends Factory
{
    protected $model = Sequence::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'public_id' => Str::random(21),
            'line_id' => LineFactory::new(),
            // 親と同じ作品でないと、外部キー制約のエラーになる
            'story_id' => fn (array $attributes): int => Line::query()->findOrFail($attributes['line_id'])->story_id,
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
