<?php

use Database\Factories\TermFactory;
use Tests\Feature\Term\TermScenario;

beforeEach(function () {
    $this->withoutVite();
});

test('その用語の行だけが消え、一覧へリダイレクトされて、トーストが付く', function () {
    $scenario = TermScenario::create();
    TermFactory::new()->create(['story_id' => $scenario->story->id]);
    $expected = array_slice(TermScenario::termRows(), 1);

    $this->actingAs($scenario->userA);
    $response = TermScenario::send($this, 'destroy');

    $response->assertRedirect(TermScenario::listPath());
    $response->assertInertiaFlash('toast.type', 'success');
    $response->assertInertiaFlash('toast.message', '用語を削除しました');
    expect(TermScenario::termRows())->toBe($expected);
});
