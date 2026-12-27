<?php

use App\Models\User;
use Database\Factories\MotifFactory;
use Database\Factories\StoryFactory;
use Illuminate\Support\Carbon;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Feature\Motif\MotifScenario;

beforeEach(function () {
    $this->withoutVite();
});

// 公開 ID・名前・更新日時のどれで並べても通らないよう、追加した順とずらしている
test('Motif/Index が描画され、その作品のモチーフだけが追加した順に並び、編集しても順番は変わらない', function () {
    $user = User::factory()->create();
    $story = StoryFactory::new()->create(['user_id' => $user->id, 'public_id' => MotifScenario::STORY_ID]);
    $otherStory = StoryFactory::new()->create(['user_id' => $user->id]);
    $path = MotifScenario::listPath();

    foreach ([
        [$story, 'mAAAAAAAAAAAAAAAAAAAA', 'い', 5, 2],
        [$otherStory, 'bAAAAAAAAAAAAAAAAAAAA', 'ほかの作品のモチーフ', 4, 4],
        [$story, 'zAAAAAAAAAAAAAAAAAAAA', 'う', 3, 3],
        [$story, 'aAAAAAAAAAAAAAAAAAAAA', 'あ', 2, 1],
    ] as [$owner, $publicId, $name, $createdDaysAgo, $updatedDaysAgo]) {
        MotifFactory::new()->create([
            'story_id' => $owner->id,
            'public_id' => $publicId,
            'name' => $name,
            'created_at' => Carbon::now()->subDays($createdDaysAgo),
            'updated_at' => Carbon::now()->subDays($updatedDaysAgo),
        ]);
    }

    $response = $this->actingAs($user)->get($path);

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('Motif/Index')
        ->has('motifs', 3)
        ->where('motifs.0.name', 'い')
        ->where('motifs.1.name', 'う')
        ->where('motifs.2.name', 'あ')
    );

    $this->from($path)
        ->put("{$path}/zAAAAAAAAAAAAAAAAAAAA", ['name' => 'ん', 'description' => ''])
        ->assertRedirect($path);

    $this->get($path)->assertInertia(fn (Assert $page) => $page
        ->has('motifs', 3)
        ->where('motifs.0.name', 'い')
        ->where('motifs.1.name', 'ん')
        ->where('motifs.2.name', 'あ')
    );
});

test('モチーフが無ければ motifs は空の配列になる', function () {
    $scenario = MotifScenario::create();
    $story = StoryFactory::new()->create(['user_id' => $scenario->userA->id]);

    $this->actingAs($scenario->userA)
        ->get(MotifScenario::listPath($story->public_id))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Motif/Index')
            ->where('motifs', [])
        );
});

test('story は publicId・title だけ、motifs の各要素は publicId・name・description（全文。未記入なら null）だけを持つ', function () {
    $user = User::factory()->create();
    $story = StoryFactory::new()->create([
        'user_id' => $user->id,
        'public_id' => MotifScenario::STORY_ID,
        'title' => '星降る街の記録',
    ]);
    $longDescription = "一行目\n\n".str_repeat('あ', 9995);

    foreach ([
        ['K8vMd3XqTf6RzN1sLb5Yw', '星屑', $longDescription],
        ['e2HgPu7JcW9aQx4VoZk0B', '消えかけの灯り', null],
    ] as [$publicId, $name, $description]) {
        MotifFactory::new()->create([
            'story_id' => $story->id,
            'public_id' => $publicId,
            'name' => $name,
            'description' => $description,
        ]);
    }

    $response = $this->actingAs($user)->get(MotifScenario::listPath());

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->has('story', fn (Assert $props) => $props
            ->where('publicId', MotifScenario::STORY_ID)
            ->where('title', '星降る街の記録')
        )
        ->has('motifs', 2)
        ->has('motifs.0', fn (Assert $props) => $props
            ->where('publicId', 'K8vMd3XqTf6RzN1sLb5Yw')
            ->where('name', '星屑')
            ->where('description', $longDescription)
        )
        ->has('motifs.1', fn (Assert $props) => $props
            ->where('publicId', 'e2HgPu7JcW9aQx4VoZk0B')
            ->where('name', '消えかけの灯り')
            ->where('description', null)
        )
    );
});
