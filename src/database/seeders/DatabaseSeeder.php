<?php

namespace Database\Seeders;

use App\Models\User;
use Database\Factories\CharacterFactory;
use Database\Factories\EraFactory;
use Database\Factories\LineFactory;
use Database\Factories\LocationFactory;
use Database\Factories\MotifFactory;
use Database\Factories\ReferenceFactory;
use Database\Factories\SceneFactory;
use Database\Factories\SequenceFactory;
use Database\Factories\StoryFactory;
use Database\Factories\TermFactory;
use Database\Factories\ThemeFactory;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // User::factory(10)->create();

        $user = User::factory()->create([
            'name' => 'Test User',
            'email' => 'test@example.com',
        ]);

        foreach (StoryFactory::new()->count(4)->create(['user_id' => $user->id]) as $story) {
            ThemeFactory::new()->create(['story_id' => $story->id]);
            EraFactory::new()->create(['story_id' => $story->id]);
            LocationFactory::new()->count(2)->create(['story_id' => $story->id]);
            LocationFactory::new()->create(['story_id' => $story->id, 'description' => null]);
            MotifFactory::new()->count(2)->create(['story_id' => $story->id]);
            MotifFactory::new()->create(['story_id' => $story->id, 'description' => null]);
            CharacterFactory::new()->count(2)->create(['story_id' => $story->id]);
            CharacterFactory::new()->nameOnly()->create(['story_id' => $story->id]);
            TermFactory::new()->count(2)->create(['story_id' => $story->id]);
            TermFactory::new()->nameOnly()->create(['story_id' => $story->id]);
            ReferenceFactory::new()->count(2)->create(['story_id' => $story->id]);
            ReferenceFactory::new()->titleOnly()->create(['story_id' => $story->id]);
            $this->createStructure($story->id);
        }
        StoryFactory::new()->create(['user_id' => $user->id]);
    }

    private function createStructure(int $storyId): void
    {
        $firstLine = LineFactory::new()->create(['story_id' => $storyId, 'sort_order' => 1]);
        $firstSequence = SequenceFactory::new()->create(['line_id' => $firstLine->id, 'sort_order' => 1]);
        SceneFactory::new()->create(['sequence_id' => $firstSequence->id, 'sort_order' => 1]);
        SceneFactory::new()->summaryOnly()->create(['sequence_id' => $firstSequence->id, 'sort_order' => 2]);
        $secondSequence = SequenceFactory::new()->summaryOnly()->create(['line_id' => $firstLine->id, 'sort_order' => 2]);
        SceneFactory::new()->create(['sequence_id' => $secondSequence->id, 'sort_order' => 1]);

        $secondLine = LineFactory::new()->create(['story_id' => $storyId, 'sort_order' => 2]);
        SequenceFactory::new()->create(['line_id' => $secondLine->id, 'sort_order' => 1]);

        LineFactory::new()->summaryOnly()->create(['story_id' => $storyId, 'sort_order' => 3]);
    }
}
