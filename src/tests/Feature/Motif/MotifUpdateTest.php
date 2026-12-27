<?php

use Database\Factories\MotifFactory;
use Tests\Feature\Motif\MotifScenario;

beforeEach(function () {
    $this->withoutVite();
});

test('そのモチーフの名前と説明だけが更新され、一覧へリダイレクトされて、トーストが付く', function () {
    $scenario = MotifScenario::create();
    MotifFactory::new()->create(['story_id' => $scenario->story->id]);
    $expected = MotifScenario::motifRows();
    $expected[0]['name'] = '星のかけら';
    $expected[0]['description'] = '拾うと願いが叶うという。';

    $this->actingAs($scenario->userA);
    $response = MotifScenario::send($this, 'update', payload: [
        'name' => '星のかけら',
        'description' => '拾うと願いが叶うという。',
    ]);

    $response->assertRedirect(MotifScenario::listPath());
    $response->assertSessionHasNoErrors();
    $response->assertInertiaFlash('toast.type', 'success');
    $response->assertInertiaFlash('toast.message', 'モチーフを保存しました');
    expect(MotifScenario::motifRows())->toBe($expected);
});

test('説明を空にして保存すると null になる', function () {
    $scenario = MotifScenario::create();
    $expected = MotifScenario::motifRows();
    $expected[0]['description'] = null;

    $this->actingAs($scenario->userA);
    MotifScenario::send($this, 'update', payload: ['name' => '星屑', 'description' => ''])
        ->assertRedirect(MotifScenario::listPath())
        ->assertSessionHasNoErrors();

    expect(MotifScenario::motifRows())->toBe($expected);
});
