<?php

use Database\Factories\StoryFactory;
use Illuminate\Support\Facades\DB;
use Tests\Feature\RelationshipMap\RelationshipMapScenario as Scenario;
use Tests\Feature\Structure\StructureScenario;

beforeEach(function () {
    $this->withoutVite();
});

test('ライン2 とライン3 を入れ替えると、図は新しい順番で求め直され、記録は変わらない', function () {
    $scenario = Scenario::create();
    $before = Scenario::changeRows();
    DB::table('lines')->where('public_id', Scenario::BATTLE)->update(['sort_order' => 30]);
    DB::table('lines')->where('public_id', Scenario::HOMECOMING)->update(['sort_order' => 20]);
    $this->actingAs($scenario->userA);

    expect(array_column(Scenario::props($this)['lines'], 'summary'))->toBe(['旅立ち', '帰郷', '鬼退治']);
    expect(Scenario::figure($this, Scenario::HOMECOMING))->toBe([
        'present' => ['桃太郎'],
        'entered' => [],
        'exited' => [],
        'absent' => ['おじいさん', '犬', '鬼'],
        'changes' => ['鬼 退場（効いていない）', '犬 退場（効いていない）'],
    ]);
    expect(Scenario::figure($this, Scenario::BATTLE))->toBe([
        'present' => ['桃太郎', '鬼'],
        'entered' => ['鬼'],
        'exited' => [],
        'absent' => ['おじいさん', '犬'],
        'changes' => ['鬼 登場', '桃太郎 登場（効いていない）'],
    ]);
    expect(Scenario::changeRows())->toBe($before);
});

test('シーンを別のシークエンスへ移すと、記録も一緒に動き、図は新しい順番で求め直される', function () {
    $scenario = Scenario::create();
    DB::table('scenes')->where('public_id', Scenario::PART_DOG)->update([
        'sequence_id' => Scenario::idOf('sequences', Scenario::DECISION),
        'sort_order' => 20,
    ]);
    $this->actingAs($scenario->userA);

    expect(Scenario::figure($this, Scenario::PART_DOG))->toBe([
        'present' => ['桃太郎'],
        'entered' => [],
        'exited' => [],
        'absent' => ['おじいさん', '犬', '鬼'],
        'changes' => ['犬 退場（効いていない）'],
    ]);
    expect(Scenario::figure($this, Scenario::COMPANIONS))->toBe([
        'present' => ['桃太郎', '犬'],
        'entered' => ['犬'],
        'exited' => [],
        'absent' => ['おじいさん', '鬼'],
        'changes' => ['犬 登場'],
    ]);
    expect(Scenario::figure($this, Scenario::DEPARTURE)['present'])->toBe(['桃太郎', '犬']);
    expect(Scenario::figure($this, Scenario::BATTLE)['present'])->toBe(['桃太郎', '犬', '鬼']);
    expect(Scenario::figure($this, Scenario::HOMECOMING))->toBe([
        'present' => ['桃太郎'],
        'entered' => [],
        'exited' => ['犬', '鬼'],
        'absent' => ['おじいさん', '犬', '鬼'],
        'changes' => ['鬼 退場', '犬 退場'],
    ]);
});

test('シークエンスを別のラインへ移すと、中のシーンの記録も一緒に動き、図は新しい順番で求め直される', function () {
    $scenario = Scenario::create();
    DB::table('sequences')->where('public_id', Scenario::DECISION)->update([
        'line_id' => Scenario::idOf('lines', Scenario::BATTLE),
        'sort_order' => 1,
    ]);
    $this->actingAs($scenario->userA);

    expect(Scenario::figure($this, Scenario::DEPARTURE))->toBe([
        'present' => ['桃太郎', 'おじいさん'],
        'entered' => ['おじいさん'],
        'exited' => [],
        'absent' => ['犬', '鬼'],
        'changes' => ['おじいさん 登場'],
    ]);
    expect(Scenario::figure($this, Scenario::RUMOR)['present'])->toBe(['桃太郎', 'おじいさん', '鬼']);
    expect(Scenario::figure($this, Scenario::DANGO))->toBe([
        'present' => ['桃太郎', '鬼'],
        'entered' => [],
        'exited' => ['おじいさん'],
        'absent' => ['おじいさん', '犬'],
        'changes' => ['おじいさん 退場'],
    ]);
    expect(Scenario::figure($this, Scenario::BATTLE))->toBe([
        'present' => ['桃太郎', '鬼'],
        'entered' => ['鬼'],
        'exited' => ['おじいさん'],
        'absent' => ['おじいさん', '犬'],
        'changes' => ['鬼 登場', '桃太郎 登場（効いていない）'],
    ]);
});

test('単位を削除すると、その単位と中の単位の記録だけがすべて消え、図は残った記録で求め直される', function (string $unit, string $target, array $removed, array $presentByPosition) {
    $scenario = Scenario::create();
    $expected = Scenario::changeRowsWithout($removed);
    $this->actingAs($scenario->userA);

    StructureScenario::send($this, "{$unit}.destroy", target: $target)
        ->assertRedirect(StructureScenario::structurePath());

    expect(Scenario::changeRows())->toBe($expected);
    foreach ($presentByPosition as $position => $present) {
        expect(Scenario::figure($this, $position)['present'])->toBe($present);
    }
})->with([
    'ライン' => ['line', Scenario::DEPARTURE, [
        Scenario::GRANDFATHER_ENTERS_DEPARTURE,
        Scenario::GRANDFATHER_EXITS_DANGO,
        Scenario::DOG_ENTERS_COMPANIONS,
        Scenario::DOG_ENTERS_MEET_DOG,
        Scenario::DOG_EXITS_PART_DOG,
    ], [
        Scenario::START => ['桃太郎'],
        Scenario::BATTLE => ['桃太郎', '鬼'],
        Scenario::HOMECOMING => ['桃太郎'],
    ]],
    'シークエンス' => ['sequence', Scenario::DECISION, [Scenario::GRANDFATHER_EXITS_DANGO], [
        Scenario::START => ['桃太郎'],
        Scenario::DEPARTURE => ['桃太郎', 'おじいさん'],
        Scenario::MEET_DOG => ['桃太郎', 'おじいさん', '犬'],
        Scenario::BATTLE => ['桃太郎', 'おじいさん', '鬼'],
        Scenario::HOMECOMING => ['桃太郎', 'おじいさん'],
    ]],
    'シーン' => ['scene', Scenario::PART_DOG, [Scenario::DOG_EXITS_PART_DOG], [
        Scenario::START => ['桃太郎'],
        Scenario::DEPARTURE => ['桃太郎', '犬'],
        Scenario::BATTLE => ['桃太郎', '犬', '鬼'],
        Scenario::HOMECOMING => ['桃太郎'],
    ]],
]);

test('構成がないときに物語の始まりに記録した人物は、後から追加したラインに引き継がれる', function () {
    $scenario = Scenario::create();
    $story = StoryFactory::new()->create(['user_id' => $scenario->userA->id])->public_id;
    $character = 'G4zNc8VbMa1SdFg6HjKl3';
    Scenario::insertCharacter(Scenario::idOf('stories', $story), $character, '姫');
    $this->actingAs($scenario->userA);

    Scenario::store($this, Scenario::payload(Scenario::START, characters: [$character]), $story)
        ->assertRedirect(Scenario::mapPath(Scenario::START, $story));
    expect(Scenario::props($this, story: $story)['presentCharacters'])
        ->toBe([['publicId' => $character, 'name' => '姫', 'enteredHere' => true]]);

    StructureScenario::send($this, 'line', story: $story, payload: ['summary' => '城を出る', 'detail' => ''])
        ->assertRedirect(StructureScenario::structurePath($story));

    $props = Scenario::props($this, story: $story);
    expect($props['selected']['summary'])->toBe('城を出る');
    expect($props['startPresenceChangeCount'])->toBe(1);
    expect($props['presentCharacters'])
        ->toBe([['publicId' => $character, 'name' => '姫', 'enteredHere' => false]]);
});
