<?php

use Tests\Feature\Term\TermScenario;

beforeEach(function () {
    $this->withoutVite();
});

dataset('入力を送る操作', [
    '追加' => ['store'],
    '更新' => ['update'],
]);

/**
 * @return array<string, mixed>
 */
function sentTermRow(string $action): array
{
    $rows = TermScenario::termRows();

    return $action === 'store' ? $rows[count($rows) - 1] : $rows[0];
}

test('前後の空白は削って保存され、説明の途中の改行と空行は残る', function (string $action) {
    $scenario = TermScenario::create();

    $this->actingAs($scenario->userA);
    TermScenario::send($this, $action, payload: [
        'name' => "\n　 \t時計塔\t 　\n",
        'reading' => "\n　 \tとけいとう\t 　\n",
        'description' => "\n　 \t一行目\n二行目\n\n四行目\t 　\n",
    ])->assertRedirect(TermScenario::listPath())->assertSessionHasNoErrors();

    expect(sentTermRow($action))->toMatchArray([
        'name' => '時計塔',
        'reading' => 'とけいとう',
        'description' => "一行目\n二行目\n\n四行目",
    ]);
})->with('入力を送る操作');

test('空白だけの読みと説明は null になる', function (string $action, string $blank) {
    $scenario = TermScenario::create();

    $this->actingAs($scenario->userA);
    TermScenario::send($this, $action, payload: ['name' => '時計塔', 'reading' => $blank, 'description' => $blank])
        ->assertRedirect(TermScenario::listPath())
        ->assertSessionHasNoErrors();

    expect(sentTermRow($action))->toMatchArray(['name' => '時計塔', 'reading' => null, 'description' => null]);
})->with('入力を送る操作')->with([
    '半角スペース' => ['   '],
    '全角スペース' => ['　　'],
    'タブと改行' => ["\t\n\n"],
]);

test('名前と読み 100 文字・説明 10,000 文字（全角）ちょうどまで、前後の空白を削った後で数えて保存できる', function (string $action, string $before, string $after) {
    $scenario = TermScenario::create();
    $name = str_repeat('あ', 100);
    $reading = str_repeat('ア', 100);
    $description = str_repeat('い', 10000);

    $this->actingAs($scenario->userA);
    TermScenario::send($this, $action, payload: [
        'name' => $before.$name.$after,
        'reading' => $before.$reading.$after,
        'description' => $before.$description.$after,
    ])->assertRedirect(TermScenario::listPath())->assertSessionHasNoErrors();

    expect(sentTermRow($action))->toMatchArray([
        'name' => $name,
        'reading' => $reading,
        'description' => $description,
    ]);
})->with('入力を送る操作')->with([
    'ちょうど' => ['', ''],
    '前後に空白がある' => ['　　 ', " \t\n"],
]);

test('読みの文字の種類は問わない', function (string $action, string $reading) {
    $scenario = TermScenario::create();

    $this->actingAs($scenario->userA);
    TermScenario::send($this, $action, payload: ['name' => '時計塔', 'reading' => $reading, 'description' => ''])
        ->assertRedirect(TermScenario::listPath())
        ->assertSessionHasNoErrors();

    expect(sentTermRow($action))->toMatchArray(['name' => '時計塔', 'reading' => $reading]);
})->with('入力を送る操作')->with([
    'ひらがな' => ['とけいとう'],
    'カタカナ' => ['トケイトウ'],
    '漢字' => ['時計塔'],
    '英数字' => ['ClockTower12'],
]);

test('入力の決まりに合わなければエラーになり、用語も作品の updated_at も変わらない', function (string $action, array $payload, array $errors) {
    $scenario = TermScenario::create();
    $before = TermScenario::snapshot();

    $this->actingAs($scenario->userA);
    TermScenario::send($this, $action, payload: $payload)
        ->assertRedirect(TermScenario::listPath())
        ->assertSessionHasErrors($errors);

    expect(TermScenario::snapshot())->toBe($before);
})->with('入力を送る操作')->with([
    '名前が空' => [
        ['name' => '', 'reading' => 'よみ', 'description' => '説明'],
        ['name' => '名前を入力してください'],
    ],
    '名前が半角スペースだけ' => [
        ['name' => '   ', 'reading' => 'よみ', 'description' => '説明'],
        ['name' => '名前を入力してください'],
    ],
    '名前が全角スペースだけ' => [
        ['name' => '　　', 'reading' => 'よみ', 'description' => '説明'],
        ['name' => '名前を入力してください'],
    ],
    '名前がタブと改行だけ' => [
        ['name' => "\t\n", 'reading' => 'よみ', 'description' => '説明'],
        ['name' => '名前を入力してください'],
    ],
    '名前が 101 文字' => [
        ['name' => str_repeat('あ', 101), 'reading' => 'よみ', 'description' => '説明'],
        ['name' => '名前は100文字以内で入力してください'],
    ],
    '読みが 101 文字' => [
        ['name' => '時計塔', 'reading' => str_repeat('あ', 101), 'description' => '説明'],
        ['reading' => '読みは100文字以内で入力してください'],
    ],
    '説明が 10,001 文字' => [
        ['name' => '時計塔', 'reading' => 'よみ', 'description' => str_repeat('あ', 10001)],
        ['description' => '説明は10,000文字以内で入力してください'],
    ],
]);
