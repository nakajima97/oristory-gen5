<?php

namespace Database\Seeders;

use App\Models\User;
use Database\Factories\CharacterFactory;
use Database\Factories\EraFactory;
use Database\Factories\LineFactory;
use Database\Factories\LocationFactory;
use Database\Factories\MotifFactory;
use Database\Factories\PresenceChangeFactory;
use Database\Factories\ReferenceFactory;
use Database\Factories\RelationshipChangeFactory;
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
            [$protagonist, $companion] = CharacterFactory::new()->count(2)->create(['story_id' => $story->id])->all();
            $visitor = CharacterFactory::new()->nameOnly()->create(['story_id' => $story->id]);
            TermFactory::new()->count(2)->create(['story_id' => $story->id]);
            TermFactory::new()->nameOnly()->create(['story_id' => $story->id]);
            ReferenceFactory::new()->count(2)->create(['story_id' => $story->id]);
            ReferenceFactory::new()->titleOnly()->create(['story_id' => $story->id]);
            $this->createStructure($story->id, $protagonist->id, $companion->id, $visitor->id);
        }
        StoryFactory::new()->create(['user_id' => $user->id]);
    }

    private function createStructure(int $storyId, int $protagonistId, int $companionId, int $visitorId): void
    {
        PresenceChangeFactory::new()->create(['character_id' => $protagonistId]);

        $firstLine = LineFactory::new()->create(['story_id' => $storyId, 'sort_order' => 1]);
        PresenceChangeFactory::new()->create(['character_id' => $companionId, 'line_id' => $firstLine->id]);
        $firstSequence = SequenceFactory::new()->create(['line_id' => $firstLine->id, 'sort_order' => 1]);
        $firstScene = SceneFactory::new()->create(['sequence_id' => $firstSequence->id, 'sort_order' => 1]);
        PresenceChangeFactory::new()->create(['character_id' => $visitorId, 'scene_id' => $firstScene->id]);
        $secondScene = SceneFactory::new()->summaryOnly()->create(['sequence_id' => $firstSequence->id, 'sort_order' => 2]);
        PresenceChangeFactory::new()->exit()->create(['character_id' => $visitorId, 'scene_id' => $secondScene->id]);
        $secondSequence = SequenceFactory::new()->summaryOnly()->create(['line_id' => $firstLine->id, 'sort_order' => 2]);
        $thirdScene = SceneFactory::new()->create(['sequence_id' => $secondSequence->id, 'sort_order' => 1]);

        $secondLine = LineFactory::new()->create(['story_id' => $storyId, 'sort_order' => 2]);
        SequenceFactory::new()->create(['line_id' => $secondLine->id, 'sort_order' => 1]);

        LineFactory::new()->summaryOnly()->create(['story_id' => $storyId, 'sort_order' => 3]);

        $fromProtagonist = RelationshipChangeFactory::new()->state(['source_character_id' => $protagonistId, 'target_character_id' => $companionId]);
        $fromCompanion = RelationshipChangeFactory::new()->state(['source_character_id' => $companionId, 'target_character_id' => $protagonistId]);
        $fromVisitor = RelationshipChangeFactory::new()->state(['source_character_id' => $visitorId, 'target_character_id' => $protagonistId]);
        $fromProtagonist->create(['label' => '反発', 'line_id' => $firstLine->id]);
        $fromCompanion->create(['label' => '憧れ', 'line_id' => $firstLine->id]);
        $fromVisitor->create(['label' => '警戒', 'scene_id' => $firstScene->id]);
        $fromProtagonist->create(['label' => '信頼', 'scene_id' => $thirdScene->id]);
        $fromCompanion->end()->create(['line_id' => $secondLine->id]);
    }
}
