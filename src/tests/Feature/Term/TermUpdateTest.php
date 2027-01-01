<?php

use Database\Factories\TermFactory;
use Tests\Feature\Term\TermScenario;

beforeEach(function () {
    $this->withoutVite();
});

test('その用語の名前・読み・説明だけが更新され、一覧へリダイレクトされて、トーストが付く', function () {
    $scenario = TermScenario::create();
    TermFactory::new()->create(['story_id' => $scenario->story->id]);
    $expected = TermScenario::termRows();
    $expected[0]['name'] = '夜警';
    $expected[0]['reading'] = 'やけい';
    $expected[0]['description'] = '夜の街を見回る人々。';

    $this->actingAs($scenario->userA);
    $response = TermScenario::send($this, 'update', payload: [
        'name' => '夜警',
        'reading' => 'やけい',
        'description' => '夜の街を見回る人々。',
    ]);

    $response->assertRedirect(TermScenario::listPath());
    $response->assertSessionHasNoErrors();
    $response->assertInertiaFlash('toast.type', 'success');
    $response->assertInertiaFlash('toast.message', '用語を保存しました');
    expect(TermScenario::termRows())->toBe($expected);
});

test('読みと説明を空にして保存すると null になる', function () {
    $scenario = TermScenario::create();
    $expected = TermScenario::termRows();
    $expected[0]['reading'] = null;
    $expected[0]['description'] = null;

    $this->actingAs($scenario->userA);
    TermScenario::send($this, 'update', payload: ['name' => '灯守', 'reading' => '', 'description' => ''])
        ->assertRedirect(TermScenario::listPath())
        ->assertSessionHasNoErrors();

    expect(TermScenario::termRows())->toBe($expected);
});
