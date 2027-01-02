<?php

use App\Models\User;
use Database\Factories\StoryFactory;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Feature\Structure\StructureScenario;

beforeEach(function () {
    $this->withoutVite();
});

test('Structure/Show が描画され、その作品の構成だけが、どの段も sort_order の小さい順の入れ子で渡される', function () {
    $user = User::factory()->create();
    $story = StoryFactory::new()->create([
        'user_id' => $user->id,
        'public_id' => StructureScenario::STORY_ID,
        'title' => '星降る街の記録',
    ]);
    $otherStory = StoryFactory::new()->create(['user_id' => $user->id]);
    $longDetail = "一行目\n\n".str_repeat('あ', 9995);

    // 追加した順・公開 ID の順・概要の順のどれで並べても通らないようにしている
    $line2 = StructureScenario::insertLine($story->id, 'mAAAAAAAAAAAAAAAAAAAA', 'い', 20, null);
    StructureScenario::insertLine($story->id, 'aAAAAAAAAAAAAAAAAAAAA', 'う', 30);
    $line1 = StructureScenario::insertLine($story->id, 'zAAAAAAAAAAAAAAAAAAAA', 'え', 10, $longDetail);

    $sequence2 = StructureScenario::insertSequence($story->id, $line1, 'mBBBBBBBBBBBBBBBBBBBB', 'い', 8, $longDetail);
    $sequence3 = StructureScenario::insertSequence($story->id, $line1, 'aBBBBBBBBBBBBBBBBBBBB', 'う', 9, null);
    StructureScenario::insertSequence($story->id, $line1, 'zBBBBBBBBBBBBBBBBBBBB', 'え', 7);
    StructureScenario::insertSequence($story->id, $line2, 'kBBBBBBBBBBBBBBBBBBBB', 'お', 1);

    StructureScenario::insertScene($story->id, $sequence2, 'mCCCCCCCCCCCCCCCCCCCC', 'い', 8, null);
    StructureScenario::insertScene($story->id, $sequence2, 'aCCCCCCCCCCCCCCCCCCCC', 'う', 9);
    StructureScenario::insertScene($story->id, $sequence2, 'zCCCCCCCCCCCCCCCCCCCC', 'え', 7, $longDetail);
    StructureScenario::insertScene($story->id, $sequence3, 'kCCCCCCCCCCCCCCCCCCCC', 'お', 1);

    $otherLine = StructureScenario::insertLine($otherStory->id, 'bAAAAAAAAAAAAAAAAAAAA', 'ほかの作品', 15);
    $otherSequence = StructureScenario::insertSequence($otherStory->id, $otherLine, 'bBBBBBBBBBBBBBBBBBBBB', 'ほかの作品', 15);
    StructureScenario::insertScene($otherStory->id, $otherSequence, 'bCCCCCCCCCCCCCCCCCCCC', 'ほかの作品', 15);

    $response = $this->actingAs($user)->get(StructureScenario::structurePath());

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('Structure/Show')
        // 配列ごと比べるので、契約に無い項目が混ざっても失敗する
        ->where('story', ['publicId' => StructureScenario::STORY_ID, 'title' => '星降る街の記録'])
        ->where('lines', [
            [
                'publicId' => 'zAAAAAAAAAAAAAAAAAAAA',
                'summary' => 'え',
                'detail' => $longDetail,
                'sequences' => [
                    ['publicId' => 'zBBBBBBBBBBBBBBBBBBBB', 'summary' => 'え', 'detail' => '詳細', 'scenes' => []],
                    [
                        'publicId' => 'mBBBBBBBBBBBBBBBBBBBB',
                        'summary' => 'い',
                        'detail' => $longDetail,
                        'scenes' => [
                            ['publicId' => 'zCCCCCCCCCCCCCCCCCCCC', 'summary' => 'え', 'detail' => $longDetail],
                            ['publicId' => 'mCCCCCCCCCCCCCCCCCCCC', 'summary' => 'い', 'detail' => null],
                            ['publicId' => 'aCCCCCCCCCCCCCCCCCCCC', 'summary' => 'う', 'detail' => '詳細'],
                        ],
                    ],
                    [
                        'publicId' => 'aBBBBBBBBBBBBBBBBBBBB',
                        'summary' => 'う',
                        'detail' => null,
                        'scenes' => [
                            ['publicId' => 'kCCCCCCCCCCCCCCCCCCCC', 'summary' => 'お', 'detail' => '詳細'],
                        ],
                    ],
                ],
            ],
            [
                'publicId' => 'mAAAAAAAAAAAAAAAAAAAA',
                'summary' => 'い',
                'detail' => null,
                'sequences' => [
                    ['publicId' => 'kBBBBBBBBBBBBBBBBBBBB', 'summary' => 'お', 'detail' => '詳細', 'scenes' => []],
                ],
            ],
            ['publicId' => 'aAAAAAAAAAAAAAAAAAAAA', 'summary' => 'う', 'detail' => '詳細', 'sequences' => []],
        ])
    );
});

test('ラインが無ければ lines は空の配列になる', function () {
    $scenario = StructureScenario::create();
    $story = StoryFactory::new()->create(['user_id' => $scenario->userA->id]);

    $this->actingAs($scenario->userA)
        ->get(StructureScenario::structurePath($story->public_id))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('Structure/Show')
            ->where('lines', [])
        );
});
