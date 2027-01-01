<?php

use Database\Factories\CharacterFactory;
use Tests\Feature\Character\CharacterScenario;

beforeEach(function () {
    $this->withoutVite();
});

test('その登場人物の 10 項目だけが更新され、同じ詳細へリダイレクトされて、トーストが付く', function () {
    $scenario = CharacterScenario::create();
    CharacterFactory::new()->create(['story_id' => $scenario->story->id]);
    $expected = CharacterScenario::characterRows();
    $expected[0] = [...$expected[0], ...CharacterScenario::toColumns(CharacterScenario::payload())];

    $this->actingAs($scenario->userA);
    $response = CharacterScenario::send($this, 'update');

    $response->assertRedirect(CharacterScenario::characterPath());
    $response->assertSessionHasNoErrors();
    $response->assertInertiaFlash('toast.type', 'success');
    $response->assertInertiaFlash('toast.message', '登場人物を保存しました');
    expect(CharacterScenario::characterRows())->toBe($expected);
});

test('9 項目は、空にして保存すると、その項目だけが null になる', function (string $field) {
    $scenario = CharacterScenario::create();
    $expected = CharacterScenario::characterRows();
    $expected[0][CharacterScenario::COLUMNS[$field]] = null;

    $this->actingAs($scenario->userA);
    $response = CharacterScenario::send($this, 'update', payload: [
        ...CharacterScenario::payload('前の'),
        $field => '',
    ]);

    CharacterScenario::assertSucceeded($response, 'update');
    expect(CharacterScenario::characterRows())->toBe($expected);
})->with(array_keys(CharacterScenario::TEXT_FIELDS));
