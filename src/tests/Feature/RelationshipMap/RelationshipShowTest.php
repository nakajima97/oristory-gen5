<?php

use Tests\Feature\RelationshipMap\RelationshipMapScenario as Map;
use Tests\Feature\RelationshipMap\RelationshipScenario as Scenario;
use Tests\Feature\Structure\StructureScenario;

beforeEach(function () {
    $this->withoutVite();
});

test('図に出る関係・終わった関係・関係の記録が、契約どおりに渡される', function () {
    $scenario = Scenario::create();
    $this->actingAs($scenario->userA);

    $rumor = Map::props($this, Map::RUMOR);
    expect($rumor['relationships'])->toBe([
        ['sourcePublicId' => Map::MOMOTARO, 'targetPublicId' => Map::GRANDFATHER, 'label' => '恩義', 'changedHere' => false],
        ['sourcePublicId' => Map::GRANDFATHER, 'targetPublicId' => Map::MOMOTARO, 'label' => '育ての親', 'changedHere' => false],
    ]);
    expect($rumor['hiddenRelationshipCount'])->toBe(1);
    expect($rumor['relationshipChanges'])->toBe([
        [
            'publicId' => Scenario::DEBT_AT_RUMOR,
            'sourceName' => '桃太郎',
            'targetName' => 'おじいさん',
            'label' => '恩義',
            'isEffective' => false,
            'overriddenBy' => null,
            'absentCharacterNames' => [],
        ],
    ]);

    $companions = Map::props($this, Map::COMPANIONS);
    expect($companions['relationshipChanges'])->toBe([
        [
            'publicId' => Scenario::WARINESS_AT_COMPANIONS,
            'sourceName' => '犬',
            'targetName' => '桃太郎',
            'label' => '警戒',
            'isEffective' => true,
            'overriddenBy' => ['position' => ['position' => Map::PART_DOG, 'summary' => '犬と別れる'], 'label' => null],
            'absentCharacterNames' => [],
        ],
    ]);

    $homecoming = Map::props($this, Map::HOMECOMING);
    expect($homecoming['endedRelationships'])->toBe([
        ['sourceName' => '桃太郎', 'targetName' => '鬼', 'label' => '討伐'],
    ]);
    expect($homecoming['relationshipChanges'])->toBe([
        [
            'publicId' => Scenario::CONQUEST_ENDS_AT_HOMECOMING,
            'sourceName' => '桃太郎',
            'targetName' => '鬼',
            'label' => null,
            'isEffective' => true,
            'overriddenBy' => null,
            'absentCharacterNames' => [],
        ],
        [
            'publicId' => Scenario::GRATITUDE_AT_HOMECOMING,
            'sourceName' => '桃太郎',
            'targetName' => 'おじいさん',
            'label' => '感謝',
            'isEffective' => true,
            'overriddenBy' => null,
            'absentCharacterNames' => ['おじいさん'],
        ],
    ]);
});

test('期待値の表のとおりに、図に出る関係・太い線・件数・終わった関係・記録の説明が求められる', function (string $position, array $expected) {
    $scenario = Scenario::create();

    expect(Scenario::figure($this->actingAs($scenario->userA), $position))->toBe($expected);
})->with([
    '物語の始まり' => [Map::START, [
        'shown' => [],
        'hidden' => 1,
        'ended' => [],
        'changes' => ['桃太郎→おじいさん「恩義」（おじいさんが登場していない）'],
    ]],
    'ライン1 旅立ち' => [Map::DEPARTURE, [
        'shown' => [],
        'hidden' => 3,
        'ended' => [],
        'changes' => [
            'おじいさん→桃太郎「育ての親」（おじいさんが登場していない）',
            '桃太郎→犬「友情」（中の「犬と出会う」で「信頼」）',
        ],
    ]],
    'シークエンス1 決意する' => [Map::DECISION, [
        'shown' => [],
        'hidden' => 3,
        'ended' => [],
        'changes' => [],
    ]],
    'シーン 鬼の噂' => [Map::RUMOR, [
        'shown' => ['桃太郎→おじいさん「恩義」', 'おじいさん→桃太郎「育ての親」'],
        'hidden' => 1,
        'ended' => [],
        'changes' => ['桃太郎→おじいさん「恩義」（効いていない）'],
    ]],
    'シーン きびだんご' => [Map::DANGO, [
        'shown' => [],
        'hidden' => 3,
        'ended' => [],
        'changes' => [],
    ]],
    'シークエンス2 仲間' => [Map::COMPANIONS, [
        'shown' => [],
        'hidden' => 3,
        'ended' => [],
        'changes' => ['犬→桃太郎「警戒」（中の「犬と別れる」で終わり）'],
    ]],
    'シーン 犬と出会う' => [Map::MEET_DOG, [
        'shown' => ['桃太郎→犬「信頼」太', '犬→桃太郎「忠誠」太'],
        'hidden' => 2,
        'ended' => [],
        'changes' => ['犬→桃太郎「忠誠」', '桃太郎→犬「信頼」'],
    ]],
    'シーン 犬と別れる' => [Map::PART_DOG, [
        'shown' => [],
        'hidden' => 3,
        'ended' => ['犬→桃太郎「忠誠」'],
        'changes' => ['犬→桃太郎終わり'],
    ]],
    'ライン2 鬼退治' => [Map::BATTLE, [
        'shown' => ['桃太郎→鬼「討伐」太', '鬼→桃太郎「侮り」太'],
        'hidden' => 3,
        'ended' => [],
        'changes' => ['桃太郎→鬼「討伐」', '鬼→桃太郎「侮り」', '犬→桃太郎終わり（効いていない）'],
    ]],
    'ライン3 帰郷' => [Map::HOMECOMING, [
        'shown' => [],
        'hidden' => 4,
        'ended' => ['桃太郎→鬼「討伐」'],
        'changes' => ['桃太郎→鬼終わり', '桃太郎→おじいさん「感謝」（おじいさんが登場していない）'],
    ]],
]);

test('人物が退場しても関係は失われず、後ろのラインで再び登場すると、太い線にならずに図に出る', function () {
    $scenario = Scenario::create();
    $this->actingAs($scenario->userA);

    StructureScenario::send($this, 'line', payload: ['summary' => 'その後', 'detail' => ''])
        ->assertRedirect(StructureScenario::structurePath());
    $line = StructureScenario::latestRow('line')['public_id'];
    Map::store($this, Map::payload($line, 'entrance', [Map::GRANDFATHER]))->assertRedirect(Map::mapPath($line));

    expect(Scenario::figure($this, $line))->toBe([
        'shown' => ['桃太郎→おじいさん「感謝」', 'おじいさん→桃太郎「育ての親」'],
        'hidden' => 2,
        'ended' => [],
        'changes' => [],
    ]);
});

test('ラインで終えた関係が中の単位で始まっていると、終わりの記録に、その向きの記録を最後に適用した単位とラベルが示される', function (array $starts, string $overriddenBy) {
    $scenario = Scenario::create();
    Scenario::insertRelationship('R0aAaAaAaAaAaAaAaAaAa', Map::DEPARTURE, Map::OGRE, Map::GRANDFATHER, null);
    foreach ($starts as $i => [$position, $label]) {
        Scenario::insertRelationship("R0bBbBbBbBbBbBbBbBbB{$i}", $position, Map::OGRE, Map::GRANDFATHER, $label);
    }

    expect(Scenario::figure($this->actingAs($scenario->userA), Map::DEPARTURE)['changes'])->toBe([
        'おじいさん→桃太郎「育ての親」（おじいさんが登場していない）',
        '桃太郎→犬「友情」（中の「犬と出会う」で「信頼」）',
        "鬼→おじいさん終わり（効いていない）（中の「{$overriddenBy}」で「因縁」）",
    ]);
})->with([
    'シーンで始まる' => [[[Map::RUMOR, '因縁']], '鬼の噂'],
    'シークエンスで始まる' => [[[Map::COMPANIONS, '因縁']], '仲間'],
    // 後に適用する記録を先に入れて、記録した順で選ぶ実装では通らないようにしている
    '2 つのシーンで変わる' => [[[Map::MEET_DOG, '因縁'], [Map::RUMOR, '無関心']], '犬と出会う'],
    'シークエンスと、その中のシーンで変わる' => [[[Map::MEET_DOG, '因縁'], [Map::COMPANIONS, '無関心']], '犬と出会う'],
]);

test('中の単位で変わっても、終わりの時点で同じラベルに戻っていれば「中の」の説明は付かず、2 人とも登場していなければ関係元、関係先の順に名前が出る', function () {
    $scenario = Scenario::create();
    Scenario::insertRelationship('R0aAaAaAaAaAaAaAaAaAa', Map::DEPARTURE, Map::OGRE, Map::GRANDFATHER, '因縁');
    Scenario::insertRelationship('R0bBbBbBbBbBbBbBbBbBb', Map::RUMOR, Map::OGRE, Map::GRANDFATHER, '無関心');
    Scenario::insertRelationship('R0cCcCcCcCcCcCcCcCcCc', Map::DANGO, Map::OGRE, Map::GRANDFATHER, '因縁');

    expect(Scenario::figure($this->actingAs($scenario->userA), Map::DEPARTURE)['changes'])->toBe([
        'おじいさん→桃太郎「育ての親」（おじいさんが登場していない）',
        '桃太郎→犬「友情」（中の「犬と出会う」で「信頼」）',
        '鬼→おじいさん「因縁」（鬼とおじいさんが登場していない）',
    ]);
});

test('この位置で終わった関係は、直前のラベルで、関係元の登録順、同じなら関係先の登録順に並ぶ', function () {
    $scenario = Scenario::create();
    // 中のシーンでラベルが変わってから終わる
    Scenario::insertRelationship('R0aAaAaAaAaAaAaAaAaAa', Map::DANGO, Map::GRANDFATHER, Map::MOMOTARO, null);
    Scenario::insertRelationship('R0bBbBbBbBbBbBbBbBbBb', Map::RUMOR, Map::GRANDFATHER, Map::MOMOTARO, '心配');
    Scenario::insertRelationship('R0cCcCcCcCcCcCcCcCcCc', Map::DANGO, Map::MOMOTARO, Map::DOG, null);
    Scenario::insertRelationship('R0dDdDdDdDdDdDdDdDdDd', Map::DANGO, Map::MOMOTARO, Map::GRANDFATHER, null);

    $figure = Scenario::figure($this->actingAs($scenario->userA), Map::DECISION);

    expect($figure['ended'])->toBe([
        '桃太郎→おじいさん「恩義」',
        '桃太郎→犬「友情」',
        'おじいさん→桃太郎「育ての親」',
    ]);
    expect($figure['hidden'])->toBe(0);
});

test('大文字・小文字や濁点だけが違うラベルも、別のラベルとして扱う', function (string $before, string $after) {
    $scenario = Scenario::create();
    Scenario::insertRelationship('R0aAaAaAaAaAaAaAaAaAa', Map::DECISION, Map::GRANDFATHER, Map::MOMOTARO, $before);
    Scenario::insertRelationship('R0bBbBbBbBbBbBbBbBbBb', Map::RUMOR, Map::GRANDFATHER, Map::MOMOTARO, $after);
    $this->actingAs($scenario->userA);

    expect(Scenario::figure($this, Map::DECISION)['changes'])
        ->toBe(["おじいさん→桃太郎「{$before}」（中の「鬼の噂」で「{$after}」）"]);
    $rumor = Scenario::figure($this, Map::RUMOR);
    expect($rumor['shown'])->toBe(['桃太郎→おじいさん「恩義」', "おじいさん→桃太郎「{$after}」太"]);
    expect($rumor['changes'])->toBe(['桃太郎→おじいさん「恩義」（効いていない）', "おじいさん→桃太郎「{$after}」"]);
})->with([
    '大文字と小文字' => ['ally', 'Ally'],
    '濁点' => ['はは', 'ばば'],
]);
