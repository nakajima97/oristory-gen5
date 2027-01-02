<?php

use Tests\Feature\RelationshipMap\RelationshipMapScenario as Map;
use Tests\Feature\RelationshipMap\RelationshipScenario as Scenario;

beforeEach(function () {
    $this->withoutVite();
});

dataset('関係の操作', [
    '関係の変化を記録する' => ['store'],
    '関係の記録を消す' => ['destroy'],
]);

test('未ログインならログイン画面へリダイレクトされ、何も変わらない', function (string $action, string $story) {
    Scenario::create();
    $before = Scenario::snapshot();

    Scenario::send($this, $action, $story)->assertRedirect('/login');

    expect(Scenario::snapshot())->toBe($before);
})->with('関係の操作')->with([
    '作品がある' => [Map::STORY_ID],
    '作品がない' => [Map::UNKNOWN_ID],
]);

// ルートが無くても 404 になるので、404 を確かめるテストでは、正しい値なら成功することも確かめる
test('{story} が作品の公開 ID と一致しなければ 404 になり、何も変わらない', function (string $action, string $case) {
    $scenario = Scenario::create();
    $before = Scenario::snapshot();
    $this->actingAs($scenario->userA);

    Scenario::send($this, $action, Map::wrongValue($case, 'stories', Map::STORY_ID))->assertNotFound();

    expect(Scenario::snapshot())->toBe($before);

    Scenario::send($this, $action)->assertRedirect()->assertSessionHasNoErrors();
})->with('関係の操作')->with([
    '主キーの数字',
    '存在しない公開 ID',
    '英字の大文字・小文字を入れ替えた値',
    '20 文字',
    '22 文字',
    '末尾に半角スペース',
    '日本語だけ',
    '日本語を含む 21 文字',
]);

test('他人の作品なら 404 になり、何も変わらない', function (string $action) {
    $scenario = Scenario::create();
    $before = Scenario::snapshot();

    $this->actingAs($scenario->userA);
    Scenario::send($this, $action, Map::STORY_ID_OF_B)->assertNotFound();

    expect(Scenario::snapshot())->toBe($before);

    $this->actingAs($scenario->userB);
    Scenario::send($this, $action, Map::STORY_ID_OF_B)->assertRedirect()->assertSessionHasNoErrors();
})->with('関係の操作');

test('position がその作品の位置を指していなければ 404 になり、何も変わらない', function (string $table, string $publicId, string $case) {
    $scenario = Scenario::create();
    $before = Scenario::snapshot();
    $this->actingAs($scenario->userA);

    Scenario::store($this, Scenario::setting(Map::wrongValue($case, $table, $publicId)))->assertNotFound();

    expect(Scenario::snapshot())->toBe($before);

    Scenario::store($this, Scenario::setting($publicId))->assertRedirect(Map::mapPath($publicId));
})->with([
    'ライン' => ['lines', Map::DEPARTURE],
    'シークエンス' => ['sequences', Map::DECISION],
    'シーン' => ['scenes', Map::RUMOR],
])->with([
    '主キーの数字',
    '存在しない公開 ID',
    '英字の大文字・小文字を入れ替えた値',
    '20 文字',
    '22 文字',
    '日本語だけ',
    '日本語を含む 21 文字',
]);

test('position が他人の作品か自分の別の作品の単位なら 404 になり、何も変わらない', function (string $position) {
    $scenario = Scenario::create();
    $before = Scenario::snapshot();
    $this->actingAs($scenario->userA);

    Scenario::store($this, Scenario::setting($position))->assertNotFound();

    expect(Scenario::snapshot())->toBe($before);

    Scenario::store($this)->assertRedirect(Map::mapPath(Map::DECISION));
})->with([
    '他人の作品のライン' => [Map::LINE_ID_OF_B],
    '他人の作品のシークエンス' => [Map::SEQUENCE_ID_OF_B],
    '他人の作品のシーン' => [Map::SCENE_ID_OF_B],
    '自分の別の作品のライン' => [Map::OTHER_STORY_LINE_ID],
    '自分の別の作品のシークエンス' => [Map::OTHER_STORY_SEQUENCE_ID],
    '自分の別の作品のシーン' => [Map::OTHER_STORY_SCENE_ID],
]);

test('source・target がその作品の人物でなければ 404 になり、何も変わらない', function (string $key, string $case, string $type) {
    $scenario = Scenario::create();
    $before = Scenario::snapshot();
    $payload = [...Scenario::setting(), 'type' => $type];
    $this->actingAs($scenario->userA);

    Scenario::store($this, [...$payload, $key => Map::wrongValue($case, 'characters', $payload[$key])])->assertNotFound();

    expect(Scenario::snapshot())->toBe($before);

    Scenario::store($this, $payload)->assertRedirect(Map::mapPath(Map::DECISION));
})->with([
    '関係元' => ['source'],
    '関係先' => ['target'],
])->with([
    '主キーの数字' => ['主キーの数字'],
    '存在しない公開 ID' => ['存在しない公開 ID'],
    '英字の大文字・小文字を入れ替えた値' => ['英字の大文字・小文字を入れ替えた値'],
    '20 文字' => ['20 文字'],
    '22 文字' => ['22 文字'],
    '日本語だけ' => ['日本語だけ'],
    '日本語を含む 21 文字' => ['日本語を含む 21 文字'],
    '他人の作品の人物' => [Map::CHARACTER_ID_OF_B],
    '自分の別の作品の人物' => [Map::OTHER_STORY_CHARACTER_ID],
])->with([
    '始まる・変わる' => ['set'],
    '終わる' => ['end'],
]);

test('{relationshipChange} がその作品の関係の記録の公開 ID と一致しなければ 404 になり、何も変わらない', function (string $case) {
    $scenario = Scenario::create();
    $before = Scenario::snapshot();
    $this->actingAs($scenario->userA);

    Scenario::destroy($this, Map::wrongValue($case, 'relationship_changes', Scenario::CONQUEST_AT_BATTLE))->assertNotFound();

    expect(Scenario::snapshot())->toBe($before);

    Scenario::destroy($this)->assertRedirect(Map::mapPath(Map::BATTLE));
})->with([
    '主キーの数字' => ['主キーの数字'],
    '存在しない公開 ID' => ['存在しない公開 ID'],
    '英字の大文字・小文字を入れ替えた値' => ['英字の大文字・小文字を入れ替えた値'],
    '20 文字' => ['20 文字'],
    '22 文字' => ['22 文字'],
    '末尾に半角スペース' => ['末尾に半角スペース'],
    '日本語だけ' => ['日本語だけ'],
    '日本語を含む 21 文字' => ['日本語を含む 21 文字'],
    '他人の作品の記録' => [Scenario::RELATIONSHIP_ID_OF_B],
    '自分の別の作品の記録' => [Scenario::OTHER_STORY_RELATIONSHIP_ID],
]);

test('ルート名が、合意した URL を指す', function (string $name, array $parameters, string $path) {
    expect(route($name, $parameters, absolute: false))->toBe($path);
})->with([
    '関係の変化を記録する' => ['stories.relationship-changes.store', ['story' => 's1'], '/stories/s1/relationship-changes'],
    '関係の記録を消す' => ['stories.relationship-changes.destroy', ['story' => 's1', 'relationshipChange' => 'r1'], '/stories/s1/relationship-changes/r1'],
]);
