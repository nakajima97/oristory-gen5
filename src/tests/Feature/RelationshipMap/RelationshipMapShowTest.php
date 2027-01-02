<?php

use Database\Factories\StoryFactory;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Feature\RelationshipMap\RelationshipMapScenario as Scenario;
use Tests\Feature\RelationshipMap\RelationshipScenario;

beforeEach(function () {
    $this->withoutVite();
});

test('RelationshipMap/Show が描画され、契約どおりの props が渡される', function () {
    $scenario = RelationshipScenario::create();

    $response = $this->actingAs($scenario->userA)->get(Scenario::mapPath(Scenario::DEPARTURE));

    $response->assertOk();
    // 配列ごと比べるので、契約に無い項目が混ざっても失敗する
    $response->assertInertia(fn (Assert $page) => $page
        ->component('RelationshipMap/Show')
        ->where('story', ['publicId' => Scenario::STORY_ID, 'title' => '桃太郎'])
        ->where('startPresenceChangeCount', 1)
        ->where('startRelationshipChangeCount', 1)
        ->where('selected', ['position' => Scenario::DEPARTURE, 'summary' => '旅立ち'])
        ->where('lines', [
            [
                'publicId' => Scenario::DEPARTURE,
                'summary' => '旅立ち',
                'presenceChangeCount' => 1,
                'relationshipChangeCount' => 2,
                'sequences' => [
                    [
                        'publicId' => Scenario::DECISION,
                        'summary' => '決意する',
                        'presenceChangeCount' => 0,
                        'relationshipChangeCount' => 0,
                        'scenes' => [
                            ['publicId' => Scenario::RUMOR, 'summary' => '鬼の噂', 'presenceChangeCount' => 0, 'relationshipChangeCount' => 1],
                            ['publicId' => Scenario::DANGO, 'summary' => 'きびだんご', 'presenceChangeCount' => 1, 'relationshipChangeCount' => 0],
                        ],
                    ],
                    [
                        'publicId' => Scenario::COMPANIONS,
                        'summary' => '仲間',
                        'presenceChangeCount' => 1,
                        'relationshipChangeCount' => 1,
                        'scenes' => [
                            ['publicId' => Scenario::MEET_DOG, 'summary' => '犬と出会う', 'presenceChangeCount' => 1, 'relationshipChangeCount' => 2],
                            ['publicId' => Scenario::PART_DOG, 'summary' => '犬と別れる', 'presenceChangeCount' => 1, 'relationshipChangeCount' => 1],
                        ],
                    ],
                ],
            ],
            ['publicId' => Scenario::BATTLE, 'summary' => '鬼退治', 'presenceChangeCount' => 2, 'relationshipChangeCount' => 3, 'sequences' => []],
            ['publicId' => Scenario::HOMECOMING, 'summary' => '帰郷', 'presenceChangeCount' => 2, 'relationshipChangeCount' => 2, 'sequences' => []],
        ])
        ->where('presentCharacters', [
            ['publicId' => Scenario::MOMOTARO, 'name' => '桃太郎', 'enteredHere' => false],
        ])
        ->where('absentCharacters', [
            ['publicId' => Scenario::GRANDFATHER, 'name' => 'おじいさん'],
            ['publicId' => Scenario::DOG, 'name' => '犬'],
            ['publicId' => Scenario::OGRE, 'name' => '鬼'],
        ])
        ->where('exitedCharacters', [])
        ->where('presenceChanges', [
            [
                'publicId' => Scenario::GRANDFATHER_ENTERS_DEPARTURE,
                'characterName' => 'おじいさん',
                'type' => 'entrance',
                'isEffective' => true,
                'overriddenBy' => ['position' => Scenario::DANGO, 'summary' => 'きびだんご'],
            ],
        ])
        ->where('relationships', [])
        ->where('hiddenRelationshipCount', 3)
        ->where('endedRelationships', [])
        ->where('relationshipChanges', [
            [
                'publicId' => RelationshipScenario::FOSTER_AT_DEPARTURE,
                'sourceName' => 'おじいさん',
                'targetName' => '桃太郎',
                'label' => '育ての親',
                'isEffective' => true,
                'overriddenBy' => null,
                'absentCharacterNames' => ['おじいさん'],
            ],
            [
                'publicId' => RelationshipScenario::FRIENDSHIP_AT_DEPARTURE,
                'sourceName' => '桃太郎',
                'targetName' => '犬',
                'label' => '友情',
                'isEffective' => true,
                'overriddenBy' => ['position' => ['position' => Scenario::MEET_DOG, 'summary' => '犬と出会う'], 'label' => '信頼'],
                'absentCharacterNames' => [],
            ],
        ])
    );
});

test('この位置で退場した人物と、効いていない記録も、契約どおりに渡される', function () {
    $scenario = Scenario::create();

    $props = Scenario::props($this->actingAs($scenario->userA), Scenario::HOMECOMING);

    expect($props['exitedCharacters'])->toBe([['publicId' => Scenario::OGRE, 'name' => '鬼']]);
    expect($props['presenceChanges'])->toBe([
        [
            'publicId' => Scenario::OGRE_EXITS_HOMECOMING,
            'characterName' => '鬼',
            'type' => 'exit',
            'isEffective' => true,
            'overriddenBy' => null,
        ],
        [
            'publicId' => Scenario::DOG_EXITS_HOMECOMING,
            'characterName' => '犬',
            'type' => 'exit',
            'isEffective' => false,
            'overriddenBy' => null,
        ],
    ]);
});

test('position を付けずに開くと、時系列で最初のラインが選ばれる', function () {
    $scenario = Scenario::create();

    $props = Scenario::props($this->actingAs($scenario->userA));

    expect($props['selected'])->toBe(['position' => Scenario::DEPARTURE, 'summary' => '旅立ち']);
});

test('構成があっても、position=start で物語の始まりを選べる', function () {
    $scenario = Scenario::create();

    $props = Scenario::props($this->actingAs($scenario->userA), Scenario::START);

    expect($props['selected'])->toBe(['position' => 'start', 'summary' => null]);
});

test('ラインが 1 つもなければ、position を付けずに開くと物語の始まりが選ばれる', function () {
    $scenario = Scenario::create();
    $story = StoryFactory::new()->create(['user_id' => $scenario->userA->id]);
    Scenario::insertCharacter($story->id, 'G4zNc8VbMa1SdFg6HjKl3', '姫');

    $props = Scenario::props($this->actingAs($scenario->userA), story: $story->public_id);

    expect($props['lines'])->toBe([]);
    expect($props['startPresenceChangeCount'])->toBe(0);
    expect($props['selected'])->toBe(['position' => 'start', 'summary' => null]);
    expect($props['presentCharacters'])->toBe([]);
    expect($props['absentCharacters'])->toBe([['publicId' => 'G4zNc8VbMa1SdFg6HjKl3', 'name' => '姫']]);
    expect($props['exitedCharacters'])->toBe([]);
    expect($props['presenceChanges'])->toBe([]);
});

test('期待値の表のとおりに、終わりの時点の人物・登場の印・退場・記録の説明が求められる', function (string $position, array $expected) {
    $scenario = Scenario::create();

    expect(Scenario::figure($this->actingAs($scenario->userA), $position))->toBe($expected);
})->with([
    '物語の始まり' => [Scenario::START, [
        'present' => ['桃太郎'],
        'entered' => ['桃太郎'],
        'exited' => [],
        'absent' => ['おじいさん', '犬', '鬼'],
        'changes' => ['桃太郎 登場'],
    ]],
    'ライン1 旅立ち' => [Scenario::DEPARTURE, [
        'present' => ['桃太郎'],
        'entered' => [],
        'exited' => [],
        'absent' => ['おじいさん', '犬', '鬼'],
        'changes' => ['おじいさん 登場（中の「きびだんご」で逆になる）'],
    ]],
    'シークエンス1 決意する' => [Scenario::DECISION, [
        'present' => ['桃太郎'],
        'entered' => [],
        'exited' => ['おじいさん'],
        'absent' => ['おじいさん', '犬', '鬼'],
        'changes' => [],
    ]],
    'シーン 鬼の噂' => [Scenario::RUMOR, [
        'present' => ['桃太郎', 'おじいさん'],
        'entered' => [],
        'exited' => [],
        'absent' => ['犬', '鬼'],
        'changes' => [],
    ]],
    'シーン きびだんご' => [Scenario::DANGO, [
        'present' => ['桃太郎'],
        'entered' => [],
        'exited' => ['おじいさん'],
        'absent' => ['おじいさん', '犬', '鬼'],
        'changes' => ['おじいさん 退場'],
    ]],
    'シークエンス2 仲間' => [Scenario::COMPANIONS, [
        'present' => ['桃太郎'],
        'entered' => [],
        'exited' => [],
        'absent' => ['おじいさん', '犬', '鬼'],
        'changes' => ['犬 登場（中の「犬と別れる」で逆になる）'],
    ]],
    'シーン 犬と出会う' => [Scenario::MEET_DOG, [
        'present' => ['桃太郎', '犬'],
        'entered' => [],
        'exited' => [],
        'absent' => ['おじいさん', '鬼'],
        'changes' => ['犬 登場（効いていない）'],
    ]],
    'シーン 犬と別れる' => [Scenario::PART_DOG, [
        'present' => ['桃太郎'],
        'entered' => [],
        'exited' => ['犬'],
        'absent' => ['おじいさん', '犬', '鬼'],
        'changes' => ['犬 退場'],
    ]],
    'ライン2 鬼退治' => [Scenario::BATTLE, [
        'present' => ['桃太郎', '鬼'],
        'entered' => ['鬼'],
        'exited' => [],
        'absent' => ['おじいさん', '犬'],
        'changes' => ['鬼 登場', '桃太郎 登場（効いていない）'],
    ]],
    'ライン3 帰郷' => [Scenario::HOMECOMING, [
        'present' => ['桃太郎'],
        'entered' => [],
        'exited' => ['鬼'],
        'absent' => ['おじいさん', '犬', '鬼'],
        'changes' => ['鬼 退場', '犬 退場（効いていない）'],
    ]],
]);

test('ラインで退場させた人物が中の単位で登場していると、ラインの図に残り、その人物の記録を最後に適用した単位が示される', function (array $entrances, string $overriddenBy) {
    $scenario = Scenario::create();
    Scenario::insertChange('P0aAaAaAaAaAaAaAaAaAa', Scenario::DEPARTURE, Scenario::MOMOTARO, 'exit');
    foreach ($entrances as $i => $position) {
        Scenario::insertChange("P0bBbBbBbBbBbBbBbBbB{$i}", $position, Scenario::MOMOTARO, 'entrance');
    }

    expect(Scenario::figure($this->actingAs($scenario->userA), Scenario::DEPARTURE))->toBe([
        'present' => ['桃太郎'],
        'entered' => [],
        'exited' => [],
        'absent' => ['おじいさん', '犬', '鬼'],
        'changes' => [
            'おじいさん 登場（中の「きびだんご」で逆になる）',
            "桃太郎 退場（中の「{$overriddenBy}」で逆になる）",
        ],
    ]);
})->with([
    'シーンで登場' => [[Scenario::RUMOR], '鬼の噂'],
    'シークエンスで登場' => [[Scenario::COMPANIONS], '仲間'],
    // 後に適用する記録を先に入れて、記録した順で選ぶ実装では通らないようにしている
    '2 つのシーンで登場' => [[Scenario::MEET_DOG, Scenario::RUMOR], '犬と出会う'],
    'シークエンスと、その中のシーンで登場' => [[Scenario::MEET_DOG, Scenario::COMPANIONS], '犬と出会う'],
]);
