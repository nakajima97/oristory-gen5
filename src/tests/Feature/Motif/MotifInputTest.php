<?php

use Tests\Feature\Motif\MotifScenario;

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
function sentMotifRow(string $action): array
{
    $rows = MotifScenario::motifRows();

    return $action === 'store' ? $rows[count($rows) - 1] : $rows[0];
}

test('前後の空白は削って保存され、説明の途中の改行と空行は残る', function (string $action) {
    $scenario = MotifScenario::create();

    $this->actingAs($scenario->userA);
    MotifScenario::send($this, $action, payload: [
        'name' => "\n　 \t時計塔\t 　\n",
        'description' => "\n　 \t一行目\n二行目\n\n四行目\t 　\n",
    ])->assertRedirect(MotifScenario::listPath())->assertSessionHasNoErrors();

    expect(sentMotifRow($action))->toMatchArray([
        'name' => '時計塔',
        'description' => "一行目\n二行目\n\n四行目",
    ]);
})->with('入力を送る操作');

test('空白だけの説明は null になる', function (string $action, string $blank) {
    $scenario = MotifScenario::create();

    $this->actingAs($scenario->userA);
    MotifScenario::send($this, $action, payload: ['name' => '時計塔', 'description' => $blank])
        ->assertRedirect(MotifScenario::listPath())
        ->assertSessionHasNoErrors();

    expect(sentMotifRow($action))->toMatchArray(['name' => '時計塔', 'description' => null]);
})->with('入力を送る操作')->with([
    '半角スペース' => ['   '],
    '全角スペース' => ['　　'],
    'タブと改行' => ["\t\n\n"],
]);

test('名前 100 文字・説明 10,000 文字（全角）ちょうどまで、前後の空白を削った後で数えて保存できる', function (string $action, string $before, string $after) {
    $scenario = MotifScenario::create();
    $name = str_repeat('あ', 100);
    $description = str_repeat('い', 10000);

    $this->actingAs($scenario->userA);
    MotifScenario::send($this, $action, payload: [
        'name' => $before.$name.$after,
        'description' => $before.$description.$after,
    ])->assertRedirect(MotifScenario::listPath())->assertSessionHasNoErrors();

    expect(sentMotifRow($action))->toMatchArray(['name' => $name, 'description' => $description]);
})->with('入力を送る操作')->with([
    'ちょうど' => ['', ''],
    '前後に空白がある' => ['　　 ', " \t\n"],
]);

test('入力の決まりに合わなければエラーになり、モチーフも作品の updated_at も変わらない', function (string $action, array $payload, array $errors) {
    $scenario = MotifScenario::create();
    $before = MotifScenario::snapshot();

    $this->actingAs($scenario->userA);
    MotifScenario::send($this, $action, payload: $payload)
        ->assertRedirect(MotifScenario::listPath())
        ->assertSessionHasErrors($errors);

    expect(MotifScenario::snapshot())->toBe($before);
})->with('入力を送る操作')->with([
    '名前が空' => [
        ['name' => '', 'description' => '説明'],
        ['name' => '名前を入力してください'],
    ],
    '名前が半角スペースだけ' => [
        ['name' => '   ', 'description' => '説明'],
        ['name' => '名前を入力してください'],
    ],
    '名前が全角スペースだけ' => [
        ['name' => '　　', 'description' => '説明'],
        ['name' => '名前を入力してください'],
    ],
    '名前がタブと改行だけ' => [
        ['name' => "\t\n", 'description' => '説明'],
        ['name' => '名前を入力してください'],
    ],
    '名前が 101 文字' => [
        ['name' => str_repeat('あ', 101), 'description' => '説明'],
        ['name' => '名前は100文字以内で入力してください'],
    ],
    '説明が 10,001 文字' => [
        ['name' => '時計塔', 'description' => str_repeat('あ', 10001)],
        ['description' => '説明は10,000文字以内で入力してください'],
    ],
]);
