<?php

use App\Models\User;
use Database\Factories\StoryFactory;
use Database\Factories\TermFactory;
use Illuminate\Support\Carbon;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Feature\Term\TermScenario;

beforeEach(function () {
    $this->withoutVite();
});

// 公開 ID・名前・読み・更新日時のどれで並べても通らないよう、追加した順とずらしている
test('Term/Index が描画され、その作品の用語だけが追加した順に並び、編集しても順番は変わらない', function () {
    $user = User::factory()->create();
    $story = StoryFactory::new()->create(['user_id' => $user->id, 'public_id' => TermScenario::STORY_ID]);
    $otherStory = StoryFactory::new()->create(['user_id' => $user->id]);
    $path = TermScenario::listPath();

    foreach ([
        [$story, 'mAAAAAAAAAAAAAAAAAAAA', 'い', 'に', 5, 2],
        [$otherStory, 'bAAAAAAAAAAAAAAAAAAAA', 'ほかの作品の用語', 'ぬ', 4, 4],
        [$story, 'zAAAAAAAAAAAAAAAAAAAA', 'う', 'は', 3, 3],
        [$story, 'aAAAAAAAAAAAAAAAAAAAA', 'あ', 'な', 2, 1],
    ] as [$owner, $publicId, $name, $reading, $createdDaysAgo, $updatedDaysAgo]) {
        TermFactory::new()->create([
            'story_id' => $owner->id,
            'public_id' => $publicId,
            'name' => $name,
            'reading' => $reading,
            'created_at' => Carbon::now()->subDays($createdDaysAgo),
            'updated_at' => Carbon::now()->subDays($updatedDaysAgo),
        ]);
    }

    $response = $this->actingAs($user)->get($path);

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('Term/Index')
        ->has('terms', 3)
        ->where('terms.0.name', 'い')
        ->where('terms.1.name', 'う')
        ->where('terms.2.name', 'あ')
    );

    $this->from($path)
        ->put("{$path}/zAAAAAAAAAAAAAAAAAAAA", ['name' => 'ん', 'reading' => 'の', 'description' => ''])
        ->assertRedirect($path);

    $this->get($path)->assertInertia(fn (Assert $page) => $page
        ->has('terms', 3)
        ->where('terms.0.name', 'い')
        ->where('terms.1.name', 'ん')
        ->where('terms.2.name', 'あ')
    );
});

test('用語が無ければ terms は空の配列になる', function () {
    $scenario = TermScenario::create();
    $story = StoryFactory::new()->create(['user_id' => $scenario->userA->id]);

    $this->actingAs($scenario->userA)
        ->get(TermScenario::listPath($story->public_id))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Term/Index')
            ->where('terms', [])
        );
});

test('story は publicId・title だけ、terms の各要素は publicId・name・reading・description（全文。未記入の読みと説明は null）だけを持つ', function () {
    $user = User::factory()->create();
    $story = StoryFactory::new()->create([
        'user_id' => $user->id,
        'public_id' => TermScenario::STORY_ID,
        'title' => '星降る街の記録',
    ]);
    $longDescription = "一行目\n\n".str_repeat('あ', 9995);

    foreach ([
        ['K8vMd3XqTf6RzN1sLb5Yw', '灯守', 'ひもり', $longDescription],
        ['e2HgPu7JcW9aQx4VoZk0B', '北の塔', null, null],
    ] as [$publicId, $name, $reading, $description]) {
        TermFactory::new()->create([
            'story_id' => $story->id,
            'public_id' => $publicId,
            'name' => $name,
            'reading' => $reading,
            'description' => $description,
        ]);
    }

    $response = $this->actingAs($user)->get(TermScenario::listPath());

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->has('story', fn (Assert $props) => $props
            ->where('publicId', TermScenario::STORY_ID)
            ->where('title', '星降る街の記録')
        )
        ->has('terms', 2)
        ->has('terms.0', fn (Assert $props) => $props
            ->where('publicId', 'K8vMd3XqTf6RzN1sLb5Yw')
            ->where('name', '灯守')
            ->where('reading', 'ひもり')
            ->where('description', $longDescription)
        )
        ->has('terms.1', fn (Assert $props) => $props
            ->where('publicId', 'e2HgPu7JcW9aQx4VoZk0B')
            ->where('name', '北の塔')
            ->where('reading', null)
            ->where('description', null)
        )
    );
});
