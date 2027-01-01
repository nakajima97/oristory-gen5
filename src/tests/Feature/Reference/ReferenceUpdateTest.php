<?php

use Database\Factories\ReferenceFactory;
use Tests\Feature\Reference\ReferenceScenario;

beforeEach(function () {
    $this->withoutVite();
});

test('その参考文献のタイトル・著者・出典・メモだけが更新され、一覧へリダイレクトされて、トーストが付く', function () {
    $scenario = ReferenceScenario::create();
    ReferenceFactory::new()->create(['story_id' => $scenario->story->id]);
    $payload = [
        'title' => '港の灯台、来春に無人化',
        'author' => '北川 守',
        'source' => '港町新聞 1988年11月3日 朝刊',
        'memo' => '無人化の経緯。',
    ];
    $expected = ReferenceScenario::referenceRows();
    $expected[0] = [...$expected[0], ...$payload];

    $this->actingAs($scenario->userA);
    $response = ReferenceScenario::send($this, 'update', payload: $payload);

    $response->assertRedirect(ReferenceScenario::listPath());
    $response->assertSessionHasNoErrors();
    $response->assertInertiaFlash('toast.type', 'success');
    $response->assertInertiaFlash('toast.message', '参考文献を保存しました');
    expect(ReferenceScenario::referenceRows())->toBe($expected);
});

test('著者・出典・メモを空にして保存すると null になる', function () {
    $scenario = ReferenceScenario::create();
    $expected = ReferenceScenario::referenceRows();
    $expected[0] = [...$expected[0], 'author' => null, 'source' => null, 'memo' => null];

    $this->actingAs($scenario->userA);
    ReferenceScenario::send($this, 'update', payload: [
        'title' => ReferenceScenario::SAVED['title'],
        'author' => '',
        'source' => '',
        'memo' => '',
    ])
        ->assertRedirect(ReferenceScenario::listPath())
        ->assertSessionHasNoErrors();

    expect(ReferenceScenario::referenceRows())->toBe($expected);
});
