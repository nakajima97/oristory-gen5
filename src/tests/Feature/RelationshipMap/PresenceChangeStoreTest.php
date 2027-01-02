<?php

use Tests\Feature\RelationshipMap\RelationshipMapScenario as Scenario;

beforeEach(function () {
    $this->withoutVite();
});

/**
 * @param  list<string>  $changes
 * @return list<string>
 */
function sortedChanges(array $changes): array
{
    sort($changes);

    return $changes;
}

test('characters の全員について、その位置に 1 つずつ記録され、その位置の相関図へリダイレクトされて、トーストが付く', function (string $position, string $type, array $characters, array $changesAfter) {
    $scenario = Scenario::create();
    $before = Scenario::changeRows();

    $this->actingAs($scenario->userA);
    $response = Scenario::store($this, Scenario::payload($position, $type, $characters));

    $response->assertRedirect(Scenario::mapPath($position));
    $response->assertSessionHasNoErrors();
    $response->assertInertiaFlash('toast.type', 'success');
    $response->assertInertiaFlash('toast.message', '変化を記録しました');
    expect(Scenario::changesAt($position))->toBe(sortedChanges($changesAfter));

    $after = Scenario::changeRows();
    expect($after)->toHaveCount(count($before) + count($characters));
    expect(array_slice($after, 0, count($before)))->toBe($before);
})->with([
    '物語の始まりに 2 人の登場' => [Scenario::START, 'entrance', [Scenario::DOG, Scenario::OGRE], [
        '桃太郎 entrance', '犬 entrance', '鬼 entrance',
    ]],
    'ラインに 2 人の登場' => [Scenario::DEPARTURE, 'entrance', [Scenario::OGRE, Scenario::DOG], [
        'おじいさん entrance', '犬 entrance', '鬼 entrance',
    ]],
    'シークエンスに 1 人の登場' => [Scenario::DECISION, 'entrance', [Scenario::DOG], ['犬 entrance']],
    'シーンに 1 人の退場' => [Scenario::RUMOR, 'exit', [Scenario::MOMOTARO], ['桃太郎 exit']],
    '中のシーンで登場する人物の、ラインでの何も変わらない退場' => [Scenario::DEPARTURE, 'exit', [Scenario::DOG], [
        'おじいさん entrance', '犬 exit',
    ]],
    'すでに登場している人物の、何も変わらない登場' => [Scenario::RUMOR, 'entrance', [Scenario::MOMOTARO], ['桃太郎 entrance']],
]);

test('記録した変化は、その位置の記録の最後に並び、次に変わるまで後ろの位置に引き継がれる', function () {
    $scenario = Scenario::create();
    $this->actingAs($scenario->userA);

    Scenario::store($this, Scenario::payload(Scenario::BATTLE, 'entrance', [Scenario::GRANDFATHER]))
        ->assertRedirect(Scenario::mapPath(Scenario::BATTLE));

    expect(Scenario::figure($this, Scenario::BATTLE))->toBe([
        'present' => ['桃太郎', 'おじいさん', '鬼'],
        'entered' => ['おじいさん', '鬼'],
        'exited' => [],
        'absent' => ['犬'],
        'changes' => ['鬼 登場', '桃太郎 登場（効いていない）', 'おじいさん 登場'],
    ]);
    expect(Scenario::figure($this, Scenario::HOMECOMING)['present'])->toBe(['桃太郎', 'おじいさん']);
});

test('同じ種類の記録がすでにあれば、増えも変わりもしない', function (string $position, string $type, string $character) {
    $scenario = Scenario::create();
    $before = Scenario::changeRows();

    $this->actingAs($scenario->userA);
    Scenario::store($this, Scenario::payload($position, $type, [$character]))
        ->assertRedirect(Scenario::mapPath($position))
        ->assertSessionHasNoErrors();

    expect(Scenario::changeRows())->toBe($before);
})->with([
    '物語の始まりの登場' => [Scenario::START, 'entrance', Scenario::MOMOTARO],
    'ラインの登場' => [Scenario::BATTLE, 'entrance', Scenario::OGRE],
    '効いていない登場' => [Scenario::BATTLE, 'entrance', Scenario::MOMOTARO],
    'シークエンスの登場' => [Scenario::COMPANIONS, 'entrance', Scenario::DOG],
    'シーンの退場' => [Scenario::DANGO, 'exit', Scenario::GRANDFATHER],
    '効いていない退場' => [Scenario::HOMECOMING, 'exit', Scenario::DOG],
]);

test('反対の種類の記録があれば消え、それで望みどおりになるなら、新しい記録は付かない', function (string $position, string $type, string $character, string $removed) {
    $scenario = Scenario::create();
    $expected = Scenario::changeRowsWithout([$removed]);

    $this->actingAs($scenario->userA);
    Scenario::store($this, Scenario::payload($position, $type, [$character]))
        ->assertRedirect(Scenario::mapPath($position))
        ->assertSessionHasNoErrors();

    expect(Scenario::changeRows())->toBe($expected);
})->with([
    '物語の始まりで登場させた人物を、そこで退場させる' => [
        Scenario::START, 'exit', Scenario::MOMOTARO, Scenario::MOMOTARO_AT_START,
    ],
    '直前に登場していない人物を、登場させたラインで退場させる' => [
        Scenario::BATTLE, 'exit', Scenario::OGRE, Scenario::OGRE_ENTERS_BATTLE,
    ],
    '中のシーンにも記録がある人物を、登場させたシークエンスで退場させる' => [
        Scenario::COMPANIONS, 'exit', Scenario::DOG, Scenario::DOG_ENTERS_COMPANIONS,
    ],
    // 終わりの時点の状態で決める実装では、中のシーンの退場に影響されて、新しい記録が付く
    '中のシーンで退場する人物を、登場させたラインで退場させる' => [
        Scenario::DEPARTURE, 'exit', Scenario::GRANDFATHER, Scenario::GRANDFATHER_ENTERS_DEPARTURE,
    ],
    '直前に登場している人物を、退場させたシーンで登場させる' => [
        Scenario::DANGO, 'entrance', Scenario::GRANDFATHER, Scenario::GRANDFATHER_EXITS_DANGO,
    ],
    '直前に登場している人物を、退場させたラインで登場させる' => [
        Scenario::HOMECOMING, 'entrance', Scenario::OGRE, Scenario::OGRE_EXITS_HOMECOMING,
    ],
]);

test('反対の種類の記録を消しただけでは望みどおりにならないなら、新しい記録が付く', function (string $position, string $type, string $character, string $removed, array $changesAfter) {
    $scenario = Scenario::create();
    $others = Scenario::changeRowsWithout([$removed]);

    $this->actingAs($scenario->userA);
    Scenario::store($this, Scenario::payload($position, $type, [$character]))
        ->assertRedirect(Scenario::mapPath($position))
        ->assertSessionHasNoErrors();

    expect(Scenario::changesAt($position))->toBe(sortedChanges($changesAfter));
    expect(Scenario::changeRows())->toHaveCount(count($others) + 1);
    expect(array_slice(Scenario::changeRowsWithout([$removed]), 0, count($others)))->toBe($others);
})->with([
    '直前に登場している人物を、効いていない登場の記録があるラインで退場させる' => [
        Scenario::BATTLE, 'exit', Scenario::MOMOTARO, Scenario::MOMOTARO_ENTERS_BATTLE, ['鬼 entrance', '桃太郎 exit'],
    ],
    '直前に登場している人物を、効いていない登場の記録があるシーンで退場させる' => [
        Scenario::MEET_DOG, 'exit', Scenario::DOG, Scenario::DOG_ENTERS_MEET_DOG, ['犬 exit'],
    ],
    '直前に登場していない人物を、効いていない退場の記録があるラインで登場させる' => [
        Scenario::HOMECOMING, 'entrance', Scenario::DOG, Scenario::DOG_EXITS_HOMECOMING, ['鬼 exit', '犬 entrance'],
    ],
]);

test('まとめて送った人物は、1 人ずつ、その人物の今の記録に合わせて記録される', function () {
    $scenario = Scenario::create();

    $this->actingAs($scenario->userA);
    Scenario::store($this, Scenario::payload(Scenario::HOMECOMING, 'entrance', [
        Scenario::MOMOTARO, Scenario::GRANDFATHER, Scenario::DOG, Scenario::OGRE,
    ]))->assertRedirect(Scenario::mapPath(Scenario::HOMECOMING));

    expect(Scenario::changesAt(Scenario::HOMECOMING))
        ->toBe(sortedChanges(['桃太郎 entrance', 'おじいさん entrance', '犬 entrance']));
});

test('characters の中で同じ人物が重なっていれば、1 人として扱われる', function (string $position, string $type, string $character, array $changesAfter) {
    $scenario = Scenario::create();

    $this->actingAs($scenario->userA);
    Scenario::store($this, Scenario::payload($position, $type, [$character, $character]))
        ->assertRedirect(Scenario::mapPath($position))
        ->assertSessionHasNoErrors();

    expect(Scenario::changesAt($position))->toBe(sortedChanges($changesAfter));
})->with([
    '物語の始まりに新しい記録が付く' => [Scenario::START, 'entrance', Scenario::DOG, ['桃太郎 entrance', '犬 entrance']],
    'シークエンスに新しい記録が付く' => [Scenario::DECISION, 'entrance', Scenario::DOG, ['犬 entrance']],
    '反対の記録が消えるだけ' => [Scenario::BATTLE, 'exit', Scenario::OGRE, ['桃太郎 entrance']],
]);

test('入力の決まりに合わなければエラーになって前のページに戻り、何も変わらない', function (array $invalid, array $missing, string $errorKey) {
    $scenario = Scenario::create();
    $before = Scenario::snapshot();
    $payload = array_diff_key([...Scenario::payload(), ...$invalid], array_flip($missing));

    $this->actingAs($scenario->userA);
    Scenario::store($this, $payload)
        ->assertRedirect(Scenario::mapPath(Scenario::DEPARTURE))
        ->assertSessionHasErrors($errorKey);

    expect(Scenario::snapshot())->toBe($before);
})->with([
    'characters が空' => [['characters' => []], [], 'characters'],
    'characters が配列でない' => [['characters' => Scenario::DOG], [], 'characters'],
    'characters が無い' => [[], ['characters'], 'characters'],
    'type が entrance・exit 以外' => [['type' => 'enter'], [], 'type'],
    'type が無い' => [[], ['type'], 'type'],
    'position が無い' => [[], ['position'], 'position'],
]);
