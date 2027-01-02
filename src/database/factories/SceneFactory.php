<?php

namespace Database\Factories;

use App\Models\Scene;
use App\Models\Sequence;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Scene>
 */
class SceneFactory extends Factory
{
    protected $model = Scene::class;

    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'public_id' => Str::random(21),
            'sequence_id' => SequenceFactory::new(),
            // 親と同じ作品でないと、外部キー制約のエラーになる
            'story_id' => fn (array $attributes): int => Sequence::query()->findOrFail($attributes['sequence_id'])->story_id,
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
