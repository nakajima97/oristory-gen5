<?php

use Tests\Feature\RelationshipMap\RelationshipMapScenario as Map;
use Tests\Feature\RelationshipMap\RelationshipScenario as Scenario;

beforeEach(function () {
    $this->withoutVite();
});

test('その位置に同じ向きの記録がなければ、1 つだけ記録され、その位置の相関図へリダイレクトされて、トーストが付く', function (array $payload) {
    $scenario = Scenario::create();
    $before = Scenario::relationshipRows();

    $this->actingAs($scenario->userA);
    $response = Scenario::store($this, $payload);

    $response->assertRedirect(Map::mapPath($payload['position']));
    $response->assertSessionHasNoErrors();
    $response->assertInertiaFlash('toast.type', 'success');
    $response->assertInertiaFlash('toast.message', '変化を記録しました');
    Scenario::expectOnlyAdded($before, $payload, $payload['label'] ?? null);
})->with([
    '物語の始まりで始まる' => [Scenario::setting(Map::START)],
    'ラインで始まる' => [Scenario::setting(Map::DEPARTURE)],
    'シークエンスで始まる' => [Scenario::setting(Map::DECISION)],
    'シーンで始まる' => [Scenario::setting(Map::RUMOR)],
    '続いている関係が変わる' => [Scenario::setting(Map::DECISION, Map::MOMOTARO, Map::GRANDFATHER, '感謝')],
    '続いている関係が終わる' => [Scenario::ending(Map::DANGO, Map::MOMOTARO, Map::GRANDFATHER)],
    '反対の向きの記録がある' => [Scenario::setting(Map::COMPANIONS, Map::MOMOTARO, Map::DOG, '警戒')],
    '反対の向きの終わりの記録がある' => [Scenario::ending(Map::PART_DOG, Map::MOMOTARO, Map::DOG)],
    '何も変わらない、同じラベルの記録' => [Scenario::setting(Map::DECISION, Map::MOMOTARO, Map::GRANDFATHER, '恩義')],
    '何も変わらない、関係がないときの終わり' => [Scenario::ending(Map::DECISION)],
    '2 人とも登場していない' => [Scenario::setting(Map::DANGO, Map::DOG, Map::OGRE)],
]);

test('記録した変化は、その位置の関係の記録の最後に並び、次に変わるまで後ろの位置に引き継がれる', function () {
    $scenario = Scenario::create();
    $this->actingAs($scenario->userA);

    Scenario::store($this, Scenario::setting(Map::DEPARTURE, Map::MOMOTARO, Map::GRANDFATHER, '敬愛'))
        ->assertRedirect(Map::mapPath(Map::DEPARTURE));
    Scenario::store($this, Scenario::setting(Map::DECISION, Map::GRANDFATHER, Map::MOMOTARO, '心配'))
        ->assertRedirect(Map::mapPath(Map::DECISION));

    expect(Scenario::figure($this, Map::DEPARTURE)['changes'])->toBe([
        'おじいさん→桃太郎「育ての親」（中の「決意する」で「心配」）',
        '桃太郎→犬「友情」（中の「犬と出会う」で「信頼」）',
        '桃太郎→おじいさん「敬愛」（中の「鬼の噂」で「恩義」）',
    ]);
    expect(Scenario::figure($this, Map::RUMOR))->toBe([
        'shown' => ['桃太郎→おじいさん「恩義」太', 'おじいさん→桃太郎「心配」'],
        'hidden' => 1,
        'ended' => [],
        'changes' => ['桃太郎→おじいさん「恩義」'],
    ]);
});

test('同じ内容の記録がすでにあれば、増えも変わりもしない', function (array $payload) {
    $scenario = Scenario::create();
    $before = Scenario::relationshipRows();

    $this->actingAs($scenario->userA);
    $response = Scenario::store($this, $payload);

    $response->assertRedirect(Map::mapPath($payload['position']));
    $response->assertSessionHasNoErrors();
    $response->assertInertiaFlash('toast.message', '変化を記録しました');
    expect(Scenario::relationshipRows())->toBe($before);
})->with([
    '物語の始まりの関係' => [Scenario::setting(Map::START, Map::MOMOTARO, Map::GRANDFATHER, '恩義')],
    'ラインの関係' => [Scenario::setting(Map::BATTLE, Map::MOMOTARO, Map::OGRE, '討伐')],
    'シークエンスの関係' => [Scenario::setting(Map::COMPANIONS, Map::DOG, Map::MOMOTARO, '警戒')],
    '効いていないシーンの関係' => [Scenario::setting(Map::RUMOR, Map::MOMOTARO, Map::GRANDFATHER, '恩義')],
    'シーンの終わり' => [Scenario::ending(Map::PART_DOG, Map::DOG, Map::MOMOTARO)],
    '効いていないラインの終わり' => [Scenario::ending(Map::BATTLE, Map::DOG, Map::MOMOTARO)],
    '前後の空白だけが違うラベル' => [Scenario::setting(Map::BATTLE, Map::MOMOTARO, Map::OGRE, ' 　討伐　 ')],
]);

test('違う内容の記録があれば消え、それで望みどおりになるなら、新しい記録は付かない', function (array $payload, string $removed) {
    $scenario = Scenario::create();
    $expected = Scenario::relationshipRowsWithout([$removed]);

    $this->actingAs($scenario->userA);
    Scenario::store($this, $payload)
        ->assertRedirect(Map::mapPath($payload['position']))
        ->assertSessionHasNoErrors();

    expect(Scenario::relationshipRows())->toBe($expected);
})->with([
    '物語の始まりで始めた関係を、そこで終える' => [
        Scenario::ending(Map::START, Map::MOMOTARO, Map::GRANDFATHER), Scenario::DEBT_AT_START,
    ],
    '直前になかった関係を、始めたラインで終える' => [
        Scenario::ending(Map::BATTLE, Map::MOMOTARO, Map::OGRE), Scenario::CONQUEST_AT_BATTLE,
    ],
    // 終わりの時点の状態で決める実装では、中のシーンの記録に影響されて、新しい記録が付く
    '中のシーンで変わる関係を、始めたラインで終える' => [
        Scenario::ending(Map::DEPARTURE, Map::MOMOTARO, Map::DOG), Scenario::FRIENDSHIP_AT_DEPARTURE,
    ],
    '中のシーンにも記録がある関係を、始めたシークエンスで終える' => [
        Scenario::ending(Map::COMPANIONS, Map::DOG, Map::MOMOTARO), Scenario::WARINESS_AT_COMPANIONS,
    ],
    '変えたシーンで、直前のラベルに戻す' => [
        Scenario::setting(Map::MEET_DOG, Map::MOMOTARO, Map::DOG, '友情'), Scenario::TRUST_AT_MEET_DOG,
    ],
    '変えたラインで、直前のラベルに戻す' => [
        Scenario::setting(Map::HOMECOMING, Map::MOMOTARO, Map::GRANDFATHER, '恩義'), Scenario::GRATITUDE_AT_HOMECOMING,
    ],
    '終えたシーンで、直前のラベルに戻す' => [
        Scenario::setting(Map::PART_DOG, Map::DOG, Map::MOMOTARO, '忠誠'), Scenario::LOYALTY_ENDS_AT_PART_DOG,
    ],
    '終えたラインで、直前のラベルに戻す' => [
        Scenario::setting(Map::HOMECOMING, Map::MOMOTARO, Map::OGRE, '討伐'), Scenario::CONQUEST_ENDS_AT_HOMECOMING,
    ],
]);

test('違う内容の記録を消しただけでは望みどおりにならないなら、新しい記録に置き換わる', function (array $payload, string $removed) {
    $scenario = Scenario::create();
    $others = Scenario::relationshipRowsWithout([$removed]);

    $this->actingAs($scenario->userA);
    Scenario::store($this, $payload)
        ->assertRedirect(Map::mapPath($payload['position']))
        ->assertSessionHasNoErrors();

    expect(array_column(Scenario::relationshipRows(), 'public_id'))->not->toContain($removed);
    Scenario::expectOnlyAdded($others, $payload, $payload['label'] ?? null);
})->with([
    '物語の始まりで始めた関係を、別のラベルにする' => [
        Scenario::setting(Map::START, Map::MOMOTARO, Map::GRANDFATHER, '感謝'), Scenario::DEBT_AT_START,
    ],
    '中のシーンで変わる関係を、始めたラインで別のラベルにする' => [
        Scenario::setting(Map::DEPARTURE, Map::MOMOTARO, Map::DOG, '信頼'), Scenario::FRIENDSHIP_AT_DEPARTURE,
    ],
    '変えたシーンで、直前とも違うラベルにする' => [
        Scenario::setting(Map::MEET_DOG, Map::MOMOTARO, Map::DOG, '相棒'), Scenario::TRUST_AT_MEET_DOG,
    ],
    '変えたラインで終える' => [
        Scenario::ending(Map::HOMECOMING, Map::MOMOTARO, Map::GRANDFATHER), Scenario::GRATITUDE_AT_HOMECOMING,
    ],
    '効いていない関係の記録があるシーンで終える' => [
        Scenario::ending(Map::RUMOR, Map::MOMOTARO, Map::GRANDFATHER), Scenario::DEBT_AT_RUMOR,
    ],
    '終えたラインで、直前とは違うラベルにする' => [
        Scenario::setting(Map::HOMECOMING, Map::MOMOTARO, Map::OGRE, '和解'), Scenario::CONQUEST_ENDS_AT_HOMECOMING,
    ],
    '効いていない終わりの記録があるラインで始める' => [
        Scenario::setting(Map::BATTLE, Map::DOG, Map::MOMOTARO, '忠誠'), Scenario::LOYALTY_ENDS_AT_BATTLE,
    ],
]);

test('置き換わった記録は、その位置の関係の記録の最後に並ぶ', function () {
    $scenario = Scenario::create();

    $this->actingAs($scenario->userA);
    Scenario::store($this, Scenario::setting(Map::BATTLE, Map::MOMOTARO, Map::OGRE, '和解'))
        ->assertRedirect(Map::mapPath(Map::BATTLE));

    expect(Scenario::figure($this, Map::BATTLE)['changes'])->toBe([
        '鬼→桃太郎「侮り」',
        '犬→桃太郎終わり（効いていない）',
        '桃太郎→鬼「和解」',
    ]);
});

test('大文字・小文字や濁点だけが違うラベルも、違う内容として置き換わる', function (string $label, string $newLabel) {
    $scenario = Scenario::create();
    $others = Scenario::relationshipRows();
    $existing = 'R0aAaAaAaAaAaAaAaAaAa';
    Scenario::insertRelationship($existing, Map::DECISION, Map::MOMOTARO, Map::OGRE, $label);
    $payload = Scenario::setting(label: $newLabel);

    $this->actingAs($scenario->userA);
    Scenario::store($this, $payload)->assertRedirect(Map::mapPath(Map::DECISION));

    Scenario::expectOnlyAdded($others, $payload, $newLabel);
})->with([
    '大文字と小文字' => ['ally', 'Ally'],
    '濁点' => ['はは', 'ばば'],
]);

test('ラベルは前後の空白を削って保存され、255 文字ちょうどまで記録できる', function (string $sent, string $saved) {
    $scenario = Scenario::create();
    $before = Scenario::relationshipRows();
    $payload = Scenario::setting(label: $sent);

    $this->actingAs($scenario->userA);
    Scenario::store($this, $payload)
        ->assertRedirect(Map::mapPath(Map::DECISION))
        ->assertSessionHasNoErrors();

    Scenario::expectOnlyAdded($before, $payload, $saved);
})->with([
    '前後に空白がある' => [" 　\t因縁の 相手\t　 ", '因縁の 相手'],
    '255 文字' => [str_repeat('あ', 255), str_repeat('あ', 255)],
    '255 文字の前後に空白がある' => [' 　'.str_repeat('あ', 255).'　 ', str_repeat('あ', 255)],
]);

test('終わるときは、label が送られても無視する', function (string $label) {
    $scenario = Scenario::create();
    $before = Scenario::relationshipRows();
    $payload = [...Scenario::ending(), 'label' => $label];

    $this->actingAs($scenario->userA);
    Scenario::store($this, $payload)
        ->assertRedirect(Map::mapPath(Map::DECISION))
        ->assertSessionHasNoErrors();

    Scenario::expectOnlyAdded($before, $payload, null);
})->with([
    'ラベル' => ['因縁'],
    '空' => [''],
    '256 文字' => [str_repeat('あ', 256)],
]);

test('入力の決まりに合わなければエラーになって前のページに戻り、何も変わらない', function (array $invalid, array $missing, array $errors) {
    $scenario = Scenario::create();
    $before = Scenario::snapshot();

    $this->actingAs($scenario->userA);
    Scenario::store($this, array_diff_key([...Scenario::setting(), ...$invalid], array_flip($missing)))
        ->assertRedirect(Map::mapPath(Map::DEPARTURE))
        ->assertSessionHasErrors($errors);

    expect(Scenario::snapshot())->toBe($before);
})->with([
    'position が無い' => [[], ['position'], ['position']],
    'type が無い' => [[], ['type'], ['type']],
    'type が set・end 以外' => [['type' => 'start'], [], ['type']],
    'source が無い' => [[], ['source'], ['source' => '誰からの関係かを選んでください']],
    'source が空' => [['source' => ''], [], ['source' => '誰からの関係かを選んでください']],
    'target が無い' => [[], ['target'], ['target' => '誰への関係かを選んでください']],
    'target が空' => [['target' => ''], [], ['target' => '誰への関係かを選んでください']],
    'source・target・label がすべて空' => [['source' => '', 'target' => '', 'label' => ''], [], [
        'source' => '誰からの関係かを選んでください',
        'target' => '誰への関係かを選んでください',
        'label' => '関係を入力してください',
    ]],
    'source と target が同じ人物' => [['target' => Map::MOMOTARO], [], ['target' => '別の人物を選んでください']],
    'end で、source と target が同じ人物' => [['type' => 'end', 'target' => Map::MOMOTARO], ['label'], ['target' => '別の人物を選んでください']],
    'end で、source が無い' => [['type' => 'end'], ['source', 'label'], ['source' => '誰からの関係かを選んでください']],
    'end で、target が無い' => [['type' => 'end'], ['target', 'label'], ['target' => '誰への関係かを選んでください']],
    'set で label が無い' => [[], ['label'], ['label' => '関係を入力してください']],
    'set で label が空' => [['label' => ''], [], ['label' => '関係を入力してください']],
    'set で label が空白だけ' => [['label' => " 　\t"], [], ['label' => '関係を入力してください']],
    'set で label が 256 文字' => [['label' => str_repeat('あ', 256)], [], ['label' => '関係は255文字以内で入力してください']],
]);
