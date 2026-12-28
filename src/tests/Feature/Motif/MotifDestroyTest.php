<?php

use Database\Factories\MotifFactory;
use Tests\Feature\Motif\MotifScenario;

beforeEach(function () {
    $this->withoutVite();
});

test('そのモチーフの行だけが消え、一覧へリダイレクトされて、トーストが付く', function () {
    $scenario = MotifScenario::create();
    MotifFactory::new()->create(['story_id' => $scenario->story->id]);
    $expected = array_slice(MotifScenario::motifRows(), 1);

    $this->actingAs($scenario->userA);
    $response = MotifScenario::send($this, 'destroy');

    $response->assertRedirect(MotifScenario::listPath());
    $response->assertInertiaFlash('toast.type', 'success');
    $response->assertInertiaFlash('toast.message', 'モチーフを削除しました');
    expect(MotifScenario::motifRows())->toBe($expected);
});
