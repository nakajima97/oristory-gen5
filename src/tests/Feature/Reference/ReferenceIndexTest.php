<?php

use App\Models\User;
use Database\Factories\ReferenceFactory;
use Database\Factories\StoryFactory;
use Illuminate\Support\Carbon;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Feature\Reference\ReferenceScenario;

beforeEach(function () {
    $this->withoutVite();
});

// 公開 ID・参考文献の各項目・更新日時のどれで並べても通らないよう、追加した順とずらしている
test('Reference/Index が描画され、その作品の参考文献だけが追加した順に並び、編集しても順番は変わらない', function () {
    $user = User::factory()->create();
    $story = StoryFactory::new()->create(['user_id' => $user->id, 'public_id' => ReferenceScenario::STORY_ID]);
    $otherStory = StoryFactory::new()->create(['user_id' => $user->id]);
    $path = ReferenceScenario::listPath();

    foreach ([
        [$story, 'mAAAAAAAAAAAAAAAAAAAA', 'い', 'に', 5, 2],
        [$otherStory, 'bAAAAAAAAAAAAAAAAAAAA', 'ほかの作品の参考文献', 'ぬ', 4, 4],
        [$story, 'zAAAAAAAAAAAAAAAAAAAA', 'う', 'は', 3, 3],
        [$story, 'aAAAAAAAAAAAAAAAAAAAA', 'あ', 'な', 2, 1],
    ] as [$owner, $publicId, $title, $text, $createdDaysAgo, $updatedDaysAgo]) {
        ReferenceFactory::new()->create([
            'story_id' => $owner->id,
            'public_id' => $publicId,
            'title' => $title,
            'author' => $text,
            'source' => $text,
            'memo' => $text,
            'created_at' => Carbon::now()->subDays($createdDaysAgo),
            'updated_at' => Carbon::now()->subDays($updatedDaysAgo),
        ]);
    }

    $response = $this->actingAs($user)->get($path);

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('Reference/Index')
        ->has('references', 3)
        ->where('references.0.title', 'い')
        ->where('references.1.title', 'う')
        ->where('references.2.title', 'あ')
    );

    $this->from($path)
        ->put("{$path}/zAAAAAAAAAAAAAAAAAAAA", ['title' => 'ん', 'author' => 'の', 'source' => 'の', 'memo' => ''])
        ->assertRedirect($path);

    $this->get($path)->assertInertia(fn (Assert $page) => $page
        ->has('references', 3)
        ->where('references.0.title', 'い')
        ->where('references.1.title', 'ん')
        ->where('references.2.title', 'あ')
    );
});

test('参考文献が無ければ references は空の配列になる', function () {
    $scenario = ReferenceScenario::create();
    $story = StoryFactory::new()->create(['user_id' => $scenario->userA->id]);

    $this->actingAs($scenario->userA)
        ->get(ReferenceScenario::listPath($story->public_id))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Reference/Index')
            ->where('references', [])
        );
});

test('story は publicId・title だけ、references の各要素は publicId・title・author・source・memo（出典とメモは全文。未記入の著者・出典・メモは null）だけを持つ', function () {
    $user = User::factory()->create();
    $story = StoryFactory::new()->create([
        'user_id' => $user->id,
        'public_id' => ReferenceScenario::STORY_ID,
        'title' => '星降る街の記録',
    ]);
    $longSource = "一行目\n\n".str_repeat('あ', 1995);
    $longMemo = "一行目\n\n".str_repeat('い', 9995);

    foreach ([
        ['K8vMd3XqTf6RzN1sLb5Yw', '灯台守の記録', '海野 灯', $longSource, $longMemo],
        ['e2HgPu7JcW9aQx4VoZk0B', '古い塔の写真集', null, null, null],
    ] as [$publicId, $title, $author, $source, $memo]) {
        ReferenceFactory::new()->create([
            'story_id' => $story->id,
            'public_id' => $publicId,
            'title' => $title,
            'author' => $author,
            'source' => $source,
            'memo' => $memo,
        ]);
    }

    $response = $this->actingAs($user)->get(ReferenceScenario::listPath());

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->has('story', fn (Assert $props) => $props
            ->where('publicId', ReferenceScenario::STORY_ID)
            ->where('title', '星降る街の記録')
        )
        ->has('references', 2)
        ->has('references.0', fn (Assert $props) => $props
            ->where('publicId', 'K8vMd3XqTf6RzN1sLb5Yw')
            ->where('title', '灯台守の記録')
            ->where('author', '海野 灯')
            ->where('source', $longSource)
            ->where('memo', $longMemo)
        )
        ->has('references.1', fn (Assert $props) => $props
            ->where('publicId', 'e2HgPu7JcW9aQx4VoZk0B')
            ->where('title', '古い塔の写真集')
            ->where('author', null)
            ->where('source', null)
            ->where('memo', null)
        )
    );
});
