<?php

use Inertia\Testing\AssertableInertia as Assert;
use Tests\Feature\RelationshipMap\RelationshipMapScenario;
use Tests\Feature\RelationshipMap\RelationshipScenario;
use Tests\Feature\Structure\StructureScenario;

beforeEach(function () {
    $this->withoutVite();
});

/**
 * STORY_ID の作品の構成を、公開 ID だけの入れ子にする
 *
 * @return array<string, array<string, list<string>>>
 */
function structureOutline(): array
{
    $outline = [];

    foreach (StructureScenario::tree()[StructureScenario::STORY_ID] as $line) {
        $outline[$line['publicId']] = array_map(
            fn (array $scenes): array => array_column($scenes, 'publicId'),
            array_column($line['sequences'], 'scenes', 'publicId'),
        );
    }

    return $outline;
}

/**
 * @param  string|null  $parent  動かす先の親。ラインなら null
 * @return array<string, string|null>
 */
function structureMoveInput(string $unit, ?string $parent, ?string $after): array
{
    return match ($unit) {
        'line' => ['after' => $after],
        'sequence' => ['line' => $parent, 'after' => $after],
        'scene' => ['sequence' => $parent, 'after' => $after],
    };
}

/**
 * 1 つの単位だけを動かした後の、あるべき構成。中の単位も、概要・詳細も一緒に動く
 *
 * @param  array<string, list<array<string, mixed>>>  $tree
 * @return array<string, list<array<string, mixed>>>
 */
function structureTreeWithMoved(array $tree, string $unit, string $target, ?string $parent, ?string $after): array
{
    $moved = null;
    $take = function (array &$siblings) use ($target, &$moved): void {
        $index = array_search($target, array_column($siblings, 'publicId'), true);

        if ($index !== false) {
            [$moved] = array_splice($siblings, $index, 1);
        }
    };
    $put = function (array &$siblings) use ($after, &$moved): void {
        $afterIndex = $after === null ? -1 : array_search($after, array_column($siblings, 'publicId'), true);

        if ($moved === null || $afterIndex === false) {
            throw new LogicException('動かす単位か、すぐ前に来る単位が無い');
        }

        array_splice($siblings, $afterIndex + 1, 0, [$moved]);
    };

    foreach ([$take, $put] as $step) {
        if ($unit === 'line') {
            $step($tree[StructureScenario::STORY_ID]);

            continue;
        }

        foreach ($tree[StructureScenario::STORY_ID] as &$line) {
            if ($unit === 'sequence' && ($step === $take || $line['publicId'] === $parent)) {
                $step($line['sequences']);
            }

            foreach ($line['sequences'] as &$sequence) {
                if ($unit === 'scene' && ($step === $take || $sequence['publicId'] === $parent)) {
                    $step($sequence['scenes']);
                }
            }
            unset($sequence);
        }
        unset($line);
    }

    return $tree;
}

dataset('3 つ並んでいる単位', [
    'ライン' => ['line', null, [
        StructureScenario::EMPTY_LINE_ID,
        StructureScenario::BRANCHED_LINE_ID,
        StructureScenario::LINE_ID,
    ]],
    'シークエンス' => ['sequence', StructureScenario::BRANCHED_LINE_ID, [
        StructureScenario::ARCHIVE_SEQUENCE_ID,
        StructureScenario::VOYAGE_SEQUENCE_ID,
        StructureScenario::KEEPER_SEQUENCE_ID,
    ]],
    'シーン' => ['scene', StructureScenario::ARCHIVE_SEQUENCE_ID, [
        StructureScenario::DOOR_SCENE_ID,
        StructureScenario::DIARY_SCENE_ID,
        StructureScenario::SECRET_SCENE_ID,
    ]],
]);

test('前提のデータは、想定した順番で並んでいる', function () {
    StructureScenario::create();

    expect(structureOutline())->toBe([
        StructureScenario::EMPTY_LINE_ID => [],
        StructureScenario::BRANCHED_LINE_ID => [
            StructureScenario::ARCHIVE_SEQUENCE_ID => [
                StructureScenario::DOOR_SCENE_ID,
                StructureScenario::DIARY_SCENE_ID,
                StructureScenario::SECRET_SCENE_ID,
            ],
            StructureScenario::VOYAGE_SEQUENCE_ID => [],
            StructureScenario::KEEPER_SEQUENCE_ID => [
                StructureScenario::REUNION_SCENE_ID,
                StructureScenario::FAREWELL_SCENE_ID,
            ],
        ],
        StructureScenario::LINE_ID => [
            StructureScenario::EMPTY_SEQUENCE_ID => [],
            StructureScenario::SEQUENCE_ID => [
                StructureScenario::SECOND_SCENE_ID,
                StructureScenario::SCENE_ID,
            ],
        ],
    ]);
});

test('動かすと、構成へリダイレクトされて、トーストが付く', function (string $unit, string $message) {
    $scenario = StructureScenario::create();

    $this->actingAs($scenario->userA);
    $response = StructureScenario::send($this, "{$unit}.move");

    $response->assertRedirect(StructureScenario::structurePath());
    $response->assertSessionHasNoErrors();
    $response->assertInertiaFlash('toast.type', 'success');
    $response->assertInertiaFlash('toast.message', $message);
})->with([
    'ライン' => ['line', 'ラインを動かしました'],
    'シークエンス' => ['sequence', 'シークエンスを動かしました'],
    'シーン' => ['scene', 'シーンを動かしました'],
]);

test('同じ親の中で動かすと、その単位だけが中の単位ごと動き、構成を開き直すとその順番で並ぶ', function (string $unit, ?string $parent, array $siblings, int $from, int $to) {
    $scenario = StructureScenario::create();
    $target = $siblings[$from];
    $others = array_values(array_diff($siblings, [$target]));
    $after = $to === 0 ? null : $others[$to - 1];
    $expected = structureTreeWithMoved(StructureScenario::tree(), $unit, $target, $parent, $after);

    $this->actingAs($scenario->userA);
    StructureScenario::send($this, "{$unit}.move", target: $target, payload: structureMoveInput($unit, $parent, $after))
        ->assertRedirect(StructureScenario::structurePath())
        ->assertSessionHasNoErrors();

    expect(StructureScenario::tree())->toBe($expected);
    StructureScenario::send($this, 'show')->assertInertia(fn (Assert $page) => $page
        ->where('lines', $expected[StructureScenario::STORY_ID])
    );
})->with('3 つ並んでいる単位')->with([
    '先頭から、途中へ' => [0, 1],
    '先頭から、最後へ' => [0, 2],
    '途中から、先頭へ' => [1, 0],
    '途中から、最後へ' => [1, 2],
    '最後から、先頭へ' => [2, 0],
    '最後から、途中へ' => [2, 1],
    '先頭のまま' => [0, 0],
    '途中のまま' => [1, 1],
    '最後のまま' => [2, 2],
]);

test('別の親の中へ動かすと、その単位だけが中の単位ごと動き、構成を開き直すとその順番で並ぶ', function (string $unit, string $target, string $parent, ?string $after) {
    $scenario = StructureScenario::create();
    $expected = structureTreeWithMoved(StructureScenario::tree(), $unit, $target, $parent, $after);

    $this->actingAs($scenario->userA);
    StructureScenario::send($this, "{$unit}.move", target: $target, payload: structureMoveInput($unit, $parent, $after))
        ->assertRedirect(StructureScenario::structurePath())
        ->assertSessionHasNoErrors();

    expect(StructureScenario::tree())->toBe($expected);
    StructureScenario::send($this, 'show')->assertInertia(fn (Assert $page) => $page
        ->where('lines', $expected[StructureScenario::STORY_ID])
    );
})->with([
    'シークエンスを、別のラインの先頭へ' => ['sequence', StructureScenario::ARCHIVE_SEQUENCE_ID, StructureScenario::LINE_ID, null],
    'シークエンスを、別のラインの途中へ' => ['sequence', StructureScenario::ARCHIVE_SEQUENCE_ID, StructureScenario::LINE_ID, StructureScenario::EMPTY_SEQUENCE_ID],
    'シークエンスを、別のラインの最後へ' => ['sequence', StructureScenario::ARCHIVE_SEQUENCE_ID, StructureScenario::LINE_ID, StructureScenario::SEQUENCE_ID],
    'シークエンスを、中が空のラインへ' => ['sequence', StructureScenario::ARCHIVE_SEQUENCE_ID, StructureScenario::EMPTY_LINE_ID, null],
    'シーンを、同じラインの別のシークエンスの先頭へ' => ['scene', StructureScenario::DIARY_SCENE_ID, StructureScenario::KEEPER_SEQUENCE_ID, null],
    'シーンを、同じラインの別のシークエンスの途中へ' => ['scene', StructureScenario::DIARY_SCENE_ID, StructureScenario::KEEPER_SEQUENCE_ID, StructureScenario::REUNION_SCENE_ID],
    'シーンを、同じラインの別のシークエンスの最後へ' => ['scene', StructureScenario::DIARY_SCENE_ID, StructureScenario::KEEPER_SEQUENCE_ID, StructureScenario::FAREWELL_SCENE_ID],
    'シーンを、同じラインの中が空のシークエンスへ' => ['scene', StructureScenario::DIARY_SCENE_ID, StructureScenario::VOYAGE_SEQUENCE_ID, null],
    'シーンを、別のラインのシークエンスの先頭へ' => ['scene', StructureScenario::DIARY_SCENE_ID, StructureScenario::SEQUENCE_ID, null],
    'シーンを、別のラインのシークエンスの途中へ' => ['scene', StructureScenario::DIARY_SCENE_ID, StructureScenario::SEQUENCE_ID, StructureScenario::SECOND_SCENE_ID],
    'シーンを、別のラインのシークエンスの最後へ' => ['scene', StructureScenario::DIARY_SCENE_ID, StructureScenario::SEQUENCE_ID, StructureScenario::SCENE_ID],
    'シーンを、別のラインの中が空のシークエンスへ' => ['scene', StructureScenario::DIARY_SCENE_ID, StructureScenario::EMPTY_SEQUENCE_ID, null],
]);

// sort_order の隙間を使う実装でも、隙間が無くなった後に順番が崩れないことを確かめる
test('続けて何度動かしても、動かしたとおりの順番で並ぶ', function (string $unit, ?string $parent, array $siblings) {
    $scenario = StructureScenario::create();
    $expected = StructureScenario::tree();
    [$first, $second, $third] = $siblings;

    $this->actingAs($scenario->userA);

    foreach ([
        [$third, $first],
        [$second, $first],
        [$third, $first],
        [$second, $first],
        [$third, $first],
        [$third, null],
        [$second, null],
        [$first, null],
        [$third, null],
        [$second, null],
        [$first, null],
    ] as [$target, $after]) {
        $expected = structureTreeWithMoved($expected, $unit, $target, $parent, $after);
        StructureScenario::send($this, "{$unit}.move", target: $target, payload: structureMoveInput($unit, $parent, $after))
            ->assertRedirect(StructureScenario::structurePath())
            ->assertSessionHasNoErrors();

        expect(StructureScenario::tree())->toBe($expected);
    }
})->with('3 つ並んでいる単位');

test('動かした後に追加した単位は、その親の中の最後に並ぶ', function (string $unit, string $target, ?string $from, ?string $to, ?string $after) {
    $scenario = StructureScenario::create();
    $expected = structureTreeWithMoved(StructureScenario::tree(), $unit, $target, $to, $after);
    $summariesIn = function (array $tree, ?string $parent) use ($unit): array {
        $lines = $tree[StructureScenario::STORY_ID];
        $siblings = match ($unit) {
            'line' => $lines,
            'sequence' => array_column($lines, 'sequences', 'publicId')[$parent],
            'scene' => array_column(array_merge(...array_column($lines, 'sequences')), 'scenes', 'publicId')[$parent],
        };

        return array_column($siblings, 'summary');
    };

    $this->actingAs($scenario->userA);
    StructureScenario::send($this, "{$unit}.move", target: $target, payload: structureMoveInput($unit, $to, $after))
        ->assertRedirect(StructureScenario::structurePath())
        ->assertSessionHasNoErrors();

    foreach (array_unique([$from, $to]) as $parent) {
        StructureScenario::send($this, $unit, parent: $parent, payload: ['summary' => '後から追加', 'detail' => ''])
            ->assertRedirect(StructureScenario::structurePath())
            ->assertSessionHasNoErrors();

        expect($summariesIn(StructureScenario::tree(), $parent))
            ->toBe([...$summariesIn($expected, $parent), '後から追加']);
    }
})->with([
    'ラインを先頭へ動かす' => ['line', StructureScenario::LINE_ID, null, null, null],
    'ラインを最後へ動かす' => ['line', StructureScenario::EMPTY_LINE_ID, null, null, StructureScenario::LINE_ID],
    'シークエンスを同じラインの最後へ動かす' => ['sequence', StructureScenario::ARCHIVE_SEQUENCE_ID, StructureScenario::BRANCHED_LINE_ID, StructureScenario::BRANCHED_LINE_ID, StructureScenario::KEEPER_SEQUENCE_ID],
    'シークエンスを別のラインの最後へ動かす' => ['sequence', StructureScenario::ARCHIVE_SEQUENCE_ID, StructureScenario::BRANCHED_LINE_ID, StructureScenario::LINE_ID, StructureScenario::SEQUENCE_ID],
    'シークエンスを中が空のラインへ動かす' => ['sequence', StructureScenario::ARCHIVE_SEQUENCE_ID, StructureScenario::BRANCHED_LINE_ID, StructureScenario::EMPTY_LINE_ID, null],
    'シーンを同じシークエンスの最後へ動かす' => ['scene', StructureScenario::DOOR_SCENE_ID, StructureScenario::ARCHIVE_SEQUENCE_ID, StructureScenario::ARCHIVE_SEQUENCE_ID, StructureScenario::SECRET_SCENE_ID],
    'シーンを別のシークエンスの最後へ動かす' => ['scene', StructureScenario::DIARY_SCENE_ID, StructureScenario::ARCHIVE_SEQUENCE_ID, StructureScenario::SEQUENCE_ID, StructureScenario::SCENE_ID],
    'シーンを中が空のシークエンスへ動かす' => ['scene', StructureScenario::DIARY_SCENE_ID, StructureScenario::ARCHIVE_SEQUENCE_ID, StructureScenario::VOYAGE_SEQUENCE_ID, null],
]);

test('登場・退場と関係の記録がある構成を動かしても、記録は変わらず、件数も単位と一緒に動き、相関図は新しい順番で求め直される', function (string $unit, string $target, ?string $parent, ?string $after, string $message, array $figures, array $relationshipFigures) {
    $scenario = RelationshipScenario::create();
    $changes = RelationshipMapScenario::changeRows();
    $relationshipChanges = RelationshipScenario::relationshipRows();
    $expected = structureTreeWithMoved(StructureScenario::tree(), $unit, $target, $parent, $after);

    $this->actingAs($scenario->userA);
    $response = StructureScenario::send($this, "{$unit}.move", target: $target, payload: structureMoveInput($unit, $parent, $after));

    $response->assertRedirect(StructureScenario::structurePath());
    $response->assertSessionHasNoErrors();
    $response->assertInertiaFlash('toast.type', 'success');
    $response->assertInertiaFlash('toast.message', $message);
    expect(RelationshipMapScenario::changeRows())->toBe($changes);
    expect(RelationshipScenario::relationshipRows())->toBe($relationshipChanges);
    expect(StructureScenario::tree())->toBe($expected);
    StructureScenario::send($this, 'show')->assertInertia(fn (Assert $page) => $page
        ->where('lines', $expected[StructureScenario::STORY_ID])
    );

    foreach ($figures as $position => $figure) {
        expect(RelationshipMapScenario::figure($this, $position))->toMatchArray($figure);
    }
    foreach ($relationshipFigures as $position => $figure) {
        expect(RelationshipScenario::figure($this, $position))->toBe($figure);
    }
})->with([
    'ライン「帰郷」を「旅立ち」のすぐ後ろへ' => [
        'line', RelationshipMapScenario::HOMECOMING, null, RelationshipMapScenario::DEPARTURE, 'ラインを動かしました',
        [
            RelationshipMapScenario::HOMECOMING => [
                'present' => ['桃太郎'],
                'changes' => ['鬼 退場（効いていない）', '犬 退場（効いていない）'],
            ],
            RelationshipMapScenario::BATTLE => ['present' => ['桃太郎', '鬼']],
        ],
        [
            RelationshipMapScenario::HOMECOMING => [
                'shown' => [],
                'hidden' => 3,
                'ended' => [],
                'changes' => ['桃太郎→鬼終わり（効いていない）', '桃太郎→おじいさん「感謝」（おじいさんが登場していない）'],
            ],
            RelationshipMapScenario::BATTLE => [
                'shown' => ['桃太郎→鬼「討伐」太', '鬼→桃太郎「侮り」太'],
                'hidden' => 3,
                'ended' => [],
                'changes' => ['桃太郎→鬼「討伐」', '鬼→桃太郎「侮り」', '犬→桃太郎終わり（効いていない）'],
            ],
        ],
    ],
    'シークエンス「決意する」を、ライン「鬼退治」の先頭へ' => [
        'sequence', RelationshipMapScenario::DECISION, RelationshipMapScenario::BATTLE, null, 'シークエンスを動かしました',
        [
            RelationshipMapScenario::DEPARTURE => ['present' => ['桃太郎', 'おじいさん']],
            RelationshipMapScenario::RUMOR => ['present' => ['桃太郎', 'おじいさん', '鬼']],
            RelationshipMapScenario::DANGO => ['present' => ['桃太郎', '鬼']],
            RelationshipMapScenario::BATTLE => ['present' => ['桃太郎', '鬼']],
        ],
        [
            RelationshipMapScenario::DEPARTURE => [
                'shown' => ['桃太郎→おじいさん「恩義」', 'おじいさん→桃太郎「育ての親」太'],
                'hidden' => 1,
                'ended' => [],
                'changes' => ['おじいさん→桃太郎「育ての親」', '桃太郎→犬「友情」（中の「犬と出会う」で「信頼」）'],
            ],
            RelationshipMapScenario::RUMOR => [
                'shown' => ['桃太郎→おじいさん「恩義」', '桃太郎→鬼「討伐」', 'おじいさん→桃太郎「育ての親」', '鬼→桃太郎「侮り」'],
                'hidden' => 1,
                'ended' => [],
                'changes' => ['桃太郎→おじいさん「恩義」（効いていない）'],
            ],
            RelationshipMapScenario::BATTLE => [
                'shown' => ['桃太郎→鬼「討伐」太', '鬼→桃太郎「侮り」太'],
                'hidden' => 3,
                'ended' => [],
                'changes' => ['桃太郎→鬼「討伐」', '鬼→桃太郎「侮り」', '犬→桃太郎終わり（効いていない）'],
            ],
        ],
    ],
    'シーン「犬と別れる」を、シークエンス「決意する」の最後へ' => [
        'scene', RelationshipMapScenario::PART_DOG, RelationshipMapScenario::DECISION, RelationshipMapScenario::DANGO, 'シーンを動かしました',
        [
            RelationshipMapScenario::PART_DOG => [
                'present' => ['桃太郎'],
                'changes' => ['犬 退場（効いていない）'],
            ],
            RelationshipMapScenario::COMPANIONS => ['present' => ['桃太郎', '犬']],
            RelationshipMapScenario::BATTLE => ['present' => ['桃太郎', '犬', '鬼']],
            RelationshipMapScenario::HOMECOMING => ['present' => ['桃太郎']],
        ],
        [
            RelationshipMapScenario::PART_DOG => [
                'shown' => [],
                'hidden' => 3,
                'ended' => [],
                'changes' => ['犬→桃太郎終わり（効いていない）'],
            ],
            RelationshipMapScenario::COMPANIONS => [
                'shown' => ['桃太郎→犬「信頼」太', '犬→桃太郎「忠誠」太'],
                'hidden' => 2,
                'ended' => [],
                'changes' => ['犬→桃太郎「警戒」（中の「犬と出会う」で「忠誠」）'],
            ],
            RelationshipMapScenario::BATTLE => [
                'shown' => ['桃太郎→犬「信頼」', '桃太郎→鬼「討伐」太', '鬼→桃太郎「侮り」太'],
                'hidden' => 2,
                'ended' => ['犬→桃太郎「忠誠」'],
                'changes' => ['桃太郎→鬼「討伐」', '鬼→桃太郎「侮り」', '犬→桃太郎終わり'],
            ],
        ],
    ],
    // 合意した期待値の表に無い動かし方なので、相関図は確かめない
    '3 段すべてに記録があるライン「旅立ち」を最後へ' => [
        'line', RelationshipMapScenario::DEPARTURE, null, RelationshipMapScenario::HOMECOMING, 'ラインを動かしました', [], [],
    ],
    '自身と中のシーンに記録があるシークエンス「仲間」を、ライン「帰郷」へ' => [
        'sequence', RelationshipMapScenario::COMPANIONS, RelationshipMapScenario::HOMECOMING, null, 'シークエンスを動かしました', [], [],
    ],
    '記録があるシーン「犬と出会う」を、同じシークエンスの最後へ' => [
        'scene', RelationshipMapScenario::MEET_DOG, RelationshipMapScenario::COMPANIONS, RelationshipMapScenario::PART_DOG, 'シーンを動かしました', [], [],
    ],
]);
