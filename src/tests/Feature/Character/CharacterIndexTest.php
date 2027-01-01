<?php

use App\Models\User;
use Database\Factories\CharacterFactory;
use Database\Factories\StoryFactory;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Feature\Character\CharacterScenario;

beforeEach(function () {
    $this->withoutVite();
});

test('Character/Index が描画され、その作品の登場人物だけが追加した順に並び、編集しても順番は変わらない', function () {
    $scenario = CharacterScenario::create();
    $publicIds = [CharacterScenario::CHARACTER_ID];

    foreach (['灯台守', '久世 朔太郎'] as $name) {
        $publicIds[] = CharacterFactory::new()
            ->create(['story_id' => $scenario->story->id, 'name' => $name])
            ->public_id;
    }

    $this->actingAs($scenario->userA);
    $response = CharacterScenario::send($this, 'index');

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page->component('Character/Index'));
    expect(array_column($response->inertiaProps('characters'), 'publicId'))->toBe($publicIds);

    foreach ([1, 0] as $i) {
        $this->travel(1)->minutes();
        $response = CharacterScenario::send($this, 'update', character: $publicIds[$i], payload: [
            ...CharacterScenario::payload(),
            'name' => "編集後 {$i}",
        ]);
        CharacterScenario::assertSucceeded($response, 'update', character: $publicIds[$i]);
    }

    $characters = CharacterScenario::send($this, 'index')->inertiaProps('characters');
    expect(array_column($characters, 'publicId'))->toBe($publicIds);
    expect(array_column($characters, 'name'))->toBe(['編集後 0', '編集後 1', '久世 朔太郎']);
});

test('登場人物がいなければ characters は空の配列になる', function () {
    $user = User::factory()->create();
    $story = StoryFactory::new()->create(['user_id' => $user->id]);

    $response = $this->actingAs($user)->get(CharacterScenario::listPath($story->public_id));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->component('Character/Index')
        ->where('characters', [])
    );
});

test('story は publicId・title だけ、characters の各要素は publicId・name・ageAndAppearanceExcerpt だけを持つ', function () {
    $scenario = CharacterScenario::create();

    $this->actingAs($scenario->userA);
    $response = CharacterScenario::send($this, 'index');

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->has('story', fn (Assert $props) => $props
            ->where('publicId', CharacterScenario::STORY_ID)
            ->where('title', '星降る街の記録')
        )
        ->has('characters', 1, fn (Assert $props) => $props
            ->where('publicId', CharacterScenario::CHARACTER_ID)
            ->where('name', '前の名前')
            ->where('ageAndAppearanceExcerpt', '前の年齢・外見')
        )
    );
});

test('ageAndAppearanceExcerpt は年齢・外見の先頭 300 文字で、「…」は足さず、未記入なら null になる', function (?string $text, ?string $excerpt) {
    $user = User::factory()->create();
    $story = StoryFactory::new()->create(['user_id' => $user->id]);
    CharacterFactory::new()->create(['story_id' => $story->id, 'age_and_appearance' => $text]);

    $response = $this->actingAs($user)->get(CharacterScenario::listPath($story->public_id));

    $response->assertOk();
    $response->assertInertia(fn (Assert $page) => $page
        ->has('characters', 1)
        ->where('characters.0.ageAndAppearanceExcerpt', $excerpt)
    );
})->with([
    '未記入' => [null, null],
    '300 文字ちょうど' => [str_repeat('あ', 299).'い', str_repeat('あ', 299).'い'],
    '301 文字' => [str_repeat('あ', 299).'いう', str_repeat('あ', 299).'い'],
    '10,000 文字' => [str_repeat('あ', 10000), str_repeat('あ', 300)],
    '300 文字目が改行' => [str_repeat('あ', 299)."\nう", str_repeat('あ', 299)."\n"],
]);
