<?php

namespace Tests\Feature\RelationshipMap;

use App\Models\Story;
use App\Models\User;
use Database\Factories\CharacterFactory;
use Database\Factories\StoryFactory;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Testing\TestResponse;
use InvalidArgumentException;
use stdClass;
use Tests\Feature\Structure\StructureScenario;
use Tests\TestCase;

/**
 * 共通の前提のデータ: ユーザー A・B と、それぞれの作品・構成（3 段すべて）・登場人物・記録。A は作品を 2 つ持つ。
 * A の作品「桃太郎」の構成と記録は、合意した期待値の表のとおり
 */
final class RelationshipMapScenario
{
    public const START = 'start';

    public const UNKNOWN_ID = 'Zz0Yy1Xx2Ww3Vv4Uu5Tt6';

    public const STORY_ID = 'q7RkZ2mWc9TbX4LpVn8Ys';

    /** ライン1 旅立ち */
    public const DEPARTURE = 'L8vMd3XqTf6RzN1sLb5Yw';

    /** シークエンス1 決意する */
    public const DECISION = 'Q9LoKs2FpN7dTq6Mw4BzY';

    /** シーン 鬼の噂 */
    public const RUMOR = 'S5nRt1CyEi8DmU6jGf3Lp';

    /** シーン きびだんご */
    public const DANGO = 'S4BzYh9LoKs2FpN7dTq6M';

    /** シークエンス2 仲間 */
    public const COMPANIONS = 'Q2HgPu7JcW9aQx4VoZk0B';

    /** シーン 犬と出会う */
    public const MEET_DOG = 'S9jRz4MmSc2XgWd6PyVf8';

    /** シーン 犬と別れる */
    public const PART_DOG = 'S1hQy3LkRb7WfVc5NxUe2';

    /** ライン2 鬼退治 */
    public const BATTLE = 'L6RzN1sLb5YwK8vMd3XqT';

    /** ライン3 帰郷 */
    public const HOMECOMING = 'L7XqTf6RzN1sLb5YwK8vM';

    public const MOMOTARO = 'C9mKx4TpWb7ZrHs2VnQe6';

    public const GRANDFATHER = 'C3jYd8LgRf5NuAi1XoSc7';

    public const DOG = 'C7wPz2HvTk9MbEq4GyJa1';

    public const OGRE = 'C1nUs6DxCm3RhLo8BfKt5';

    public const MOMOTARO_AT_START = 'P6aWq3ZsXe8DcRf1VtGb4';

    public const GRANDFATHER_ENTERS_DEPARTURE = 'P2hYn7UjMk5IoLp9QaZw1';

    public const GRANDFATHER_EXITS_DANGO = 'P8sXe4DcRf6VtGb3YhNu7';

    public const DOG_ENTERS_COMPANIONS = 'P1jMi9KoLp2QwErTyUi5A';

    public const DOG_ENTERS_MEET_DOG = 'P7kLz3XcVb8NmAs4DfGh6';

    public const DOG_EXITS_PART_DOG = 'P3qWe5RtYu7IoPa1SdFg9';

    public const OGRE_ENTERS_BATTLE = 'P9zXc2VbNm6QwEr8TyUi4';

    public const MOMOTARO_ENTERS_BATTLE = 'P4bNm8AsDf1GhJk5LzXc3';

    public const OGRE_EXITS_HOMECOMING = 'P5tGb7YhNu3JmIk9OlPq2';

    public const DOG_EXITS_HOMECOMING = 'P0rFv6TgBy4HnUj8MiKo1';

    public const OTHER_STORY_ID = 't9PzCv4RyL7oHi2EgFb8D';

    public const OTHER_STORY_LINE_ID = 'm4TqWz7KdYc2HvRs9PaXe';

    public const OTHER_STORY_SEQUENCE_ID = 'n6BfJx3UgLk8MoEi1CtVr';

    public const OTHER_STORY_SCENE_ID = 'u7WnYb2QxRf5AhKm3ZsDv';

    public const OTHER_STORY_CHARACTER_ID = 'w2KsLd9FjGh4QpWo7EiRu';

    public const OTHER_STORY_CHANGE_ID = 'y5AzSx1DcFv8GbHn3JmKl';

    public const STORY_ID_OF_B = 'B3hNfJ6sUe1GdKw5QaMx0';

    public const LINE_ID_OF_B = 'p9SdGh5NwQa7ZyFu2KbTj';

    public const SEQUENCE_ID_OF_B = 'r1VcMk8XoLe4DiHn6JgPs';

    public const SCENE_ID_OF_B = 'v3EjLp9TgCo6BuXi8NwHq';

    public const CHARACTER_ID_OF_B = 'x8QwEr3TyUi6OpAs1DfGh';

    public const CHANGE_ID_OF_B = 'z4ZxCv7BnMa2SdFg9HjKl';

    private function __construct(
        public readonly User $userA,
        public readonly User $userB,
        public readonly Story $story,
    ) {}

    /**
     * 単位も記録も、追加した順と時系列の順をずらしている。同じ位置の中の記録は、表に書かれた順に追加する
     */
    public static function create(): self
    {
        $userA = User::factory()->create();
        $userB = User::factory()->create();
        $story = self::storyUpdatedYesterday($userA, '桃太郎', self::STORY_ID);
        $otherStory = self::storyUpdatedYesterday($userA, '海辺の図書館', self::OTHER_STORY_ID);
        $storyOfB = self::storyUpdatedYesterday($userB, 'Bの作品', self::STORY_ID_OF_B);

        StructureScenario::insertLine($story->id, self::HOMECOMING, '帰郷', 30);
        $departure = StructureScenario::insertLine($story->id, self::DEPARTURE, '旅立ち', 10);
        StructureScenario::insertLine($story->id, self::BATTLE, '鬼退治', 20);
        $companions = StructureScenario::insertSequence($story->id, $departure, self::COMPANIONS, '仲間', 8);
        $decision = StructureScenario::insertSequence($story->id, $departure, self::DECISION, '決意する', 5);
        StructureScenario::insertScene($story->id, $companions, self::PART_DOG, '犬と別れる', 7);
        StructureScenario::insertScene($story->id, $companions, self::MEET_DOG, '犬と出会う', 3);
        StructureScenario::insertScene($story->id, $decision, self::DANGO, 'きびだんご', 9);
        StructureScenario::insertScene($story->id, $decision, self::RUMOR, '鬼の噂', 4);

        self::insertCharacter($story->id, self::MOMOTARO, '桃太郎');
        self::insertCharacter($story->id, self::GRANDFATHER, 'おじいさん');
        self::insertCharacter($story->id, self::DOG, '犬');
        self::insertCharacter($story->id, self::OGRE, '鬼');

        self::insertChange(self::OGRE_EXITS_HOMECOMING, self::HOMECOMING, self::OGRE, 'exit');
        self::insertChange(self::DOG_EXITS_PART_DOG, self::PART_DOG, self::DOG, 'exit');
        self::insertChange(self::DOG_EXITS_HOMECOMING, self::HOMECOMING, self::DOG, 'exit');
        self::insertChange(self::DOG_ENTERS_MEET_DOG, self::MEET_DOG, self::DOG, 'entrance');
        self::insertChange(self::OGRE_ENTERS_BATTLE, self::BATTLE, self::OGRE, 'entrance');
        self::insertChange(self::MOMOTARO_ENTERS_BATTLE, self::BATTLE, self::MOMOTARO, 'entrance');
        self::insertChange(self::DOG_ENTERS_COMPANIONS, self::COMPANIONS, self::DOG, 'entrance');
        self::insertChange(self::GRANDFATHER_EXITS_DANGO, self::DANGO, self::GRANDFATHER, 'exit');
        self::insertChange(self::GRANDFATHER_ENTERS_DEPARTURE, self::DEPARTURE, self::GRANDFATHER, 'entrance');
        self::insertChange(self::MOMOTARO_AT_START, self::START, self::MOMOTARO, 'entrance');

        foreach ([
            [
                $otherStory, '別の作品', self::OTHER_STORY_LINE_ID, self::OTHER_STORY_SEQUENCE_ID,
                self::OTHER_STORY_SCENE_ID, self::OTHER_STORY_CHARACTER_ID, self::OTHER_STORY_CHANGE_ID,
            ],
            [
                $storyOfB, 'B', self::LINE_ID_OF_B, self::SEQUENCE_ID_OF_B,
                self::SCENE_ID_OF_B, self::CHARACTER_ID_OF_B, self::CHANGE_ID_OF_B,
            ],
        ] as [$owner, $name, $linePublicId, $sequencePublicId, $scenePublicId, $characterPublicId, $changePublicId]) {
            $lineId = StructureScenario::insertLine($owner->id, $linePublicId, "{$name}のライン", 1);
            $sequenceId = StructureScenario::insertSequence($owner->id, $lineId, $sequencePublicId, "{$name}のシークエンス", 1);
            StructureScenario::insertScene($owner->id, $sequenceId, $scenePublicId, "{$name}のシーン", 1);
            self::insertCharacter($owner->id, $characterPublicId, "{$name}の人物");
            self::insertChange($changePublicId, self::START, $characterPublicId, 'entrance');
        }

        return new self($userA, $userB, $story);
    }

    private static function storyUpdatedYesterday(User $owner, string $title, string $publicId): Story
    {
        return StoryFactory::new()->create([
            'user_id' => $owner->id,
            'title' => $title,
            'public_id' => $publicId,
            'updated_at' => Carbon::now()->subDay(),
        ]);
    }

    public static function insertCharacter(int $storyId, string $publicId, string $name): void
    {
        CharacterFactory::new()->create(['story_id' => $storyId, 'public_id' => $publicId, 'name' => $name]);
    }

    /**
     * 人物の作品の記録として入れる
     */
    public static function insertChange(string $publicId, string $position, string $character, string $type): void
    {
        $characterRow = DB::table('characters')->where('public_id', $character)->first();

        self::insertChangeRow([
            'public_id' => $publicId,
            'story_id' => $characterRow->story_id,
            'character_id' => $characterRow->id,
            ...self::positionColumns($position),
            'type' => $type,
        ]);
    }

    /**
     * @param  array<string, mixed>  $row
     */
    public static function insertChangeRow(array $row): void
    {
        DB::table('presence_changes')->insert([
            ...$row,
            'created_at' => Carbon::now()->subDay(),
            'updated_at' => Carbon::now()->subDay(),
        ]);
    }

    /**
     * @return array<string, int>
     */
    private static function positionColumns(string $position): array
    {
        if ($position === self::START) {
            return [];
        }

        foreach (['line_id' => 'lines', 'sequence_id' => 'sequences', 'scene_id' => 'scenes'] as $column => $table) {
            $id = DB::table($table)->where('public_id', $position)->value('id');

            if ($id !== null) {
                return [$column => (int) $id];
            }
        }

        throw new InvalidArgumentException($position);
    }

    public static function idOf(string $table, string $publicId): int
    {
        return StructureScenario::idOf($table, $publicId);
    }

    public static function mapPath(?string $position = null, string $story = self::STORY_ID): string
    {
        $query = $position === null ? '' : '?position='.rawurlencode($position);

        return '/stories/'.rawurlencode($story).'/relationship-map'.$query;
    }

    /**
     * @param  list<string>  $characters
     * @return array<string, mixed>
     */
    public static function payload(
        string $position = self::DECISION,
        string $type = 'entrance',
        array $characters = [self::DOG],
    ): array {
        return ['position' => $position, 'type' => $type, 'characters' => $characters];
    }

    /**
     * @param  array<string, mixed>|null  $payload
     */
    public static function store(TestCase $test, ?array $payload = null, string $story = self::STORY_ID): TestResponse
    {
        return $test
            ->from(self::mapPath(self::DEPARTURE))
            ->post('/stories/'.rawurlencode($story).'/presence-changes', $payload ?? self::payload());
    }

    public static function destroy(
        TestCase $test,
        string $change = self::OGRE_ENTERS_BATTLE,
        string $story = self::STORY_ID,
    ): TestResponse {
        return $test
            ->from(self::mapPath(self::DEPARTURE))
            ->delete('/stories/'.rawurlencode($story).'/presence-changes/'.rawurlencode($change));
    }

    /**
     * 作品のほかは正しい値で送る。B の作品には、B の位置・人物・記録を送る
     *
     * @param  string  $action  show・store・destroy
     */
    public static function send(TestCase $test, string $action, string $story = self::STORY_ID): TestResponse
    {
        $ofB = $story === self::STORY_ID_OF_B;

        return match ($action) {
            'show' => $test->get(self::mapPath(story: $story)),
            'store' => self::store($test, $ofB ? self::payload(self::LINE_ID_OF_B, 'exit', [self::CHARACTER_ID_OF_B]) : null, $story),
            'destroy' => self::destroy($test, $ofB ? self::CHANGE_ID_OF_B : self::OGRE_ENTERS_BATTLE, $story),
            default => throw new InvalidArgumentException($action),
        };
    }

    /**
     * @return array<string, mixed>
     */
    public static function props(TestCase $test, ?string $position = null, string $story = self::STORY_ID): array
    {
        $response = $test->get(self::mapPath($position, $story));
        $response->assertOk();

        return $response->inertiaProps();
    }

    /**
     * 選んだ位置の図と記録を、人物の名前だけで読み取る
     *
     * @return array{present: list<string>, entered: list<string>, exited: list<string>, absent: list<string>, changes: list<string>}
     */
    public static function figure(TestCase $test, string $position): array
    {
        $props = self::props($test, $position);
        $names = fn (array $characters): array => array_values(array_column($characters, 'name'));

        return [
            'present' => $names($props['presentCharacters']),
            'entered' => $names(array_filter($props['presentCharacters'], fn (array $character): bool => $character['enteredHere'])),
            'exited' => $names($props['exitedCharacters']),
            'absent' => $names($props['absentCharacters']),
            'changes' => array_map(self::describe(...), $props['presenceChanges']),
        ];
    }

    /**
     * @param  array<string, mixed>  $change
     */
    private static function describe(array $change): string
    {
        return $change['characterName']
            .($change['type'] === 'entrance' ? ' 登場' : ' 退場')
            .($change['isEffective'] ? '' : '（効いていない）')
            .($change['overriddenBy'] === null ? '' : "（中の「{$change['overriddenBy']['summary']}」で逆になる）");
    }

    /**
     * @return list<array<string, mixed>>
     */
    public static function changeRows(): array
    {
        return DB::table('presence_changes')
            ->orderBy('id')
            ->get()
            ->map(fn (stdClass $row): array => (array) $row)
            ->all();
    }

    /**
     * @param  list<string>  $removed
     * @return list<array<string, mixed>>
     */
    public static function changeRowsWithout(array $removed): array
    {
        return array_values(array_filter(
            self::changeRows(),
            fn (array $row): bool => ! in_array($row['public_id'], $removed, true),
        ));
    }

    /**
     * その位置に付いた記録を「人物の名前 種類」で読み取る。順番は問わない
     *
     * @return list<string>
     */
    public static function changesAt(string $position): array
    {
        $columns = self::positionColumns($position);
        $changes = DB::table('presence_changes')
            ->join('characters', 'characters.id', '=', 'presence_changes.character_id')
            ->where('presence_changes.story_id', self::idOf('stories', self::STORY_ID))
            ->where('line_id', $columns['line_id'] ?? null)
            ->where('sequence_id', $columns['sequence_id'] ?? null)
            ->where('scene_id', $columns['scene_id'] ?? null)
            ->get(['characters.name', 'presence_changes.type'])
            ->map(fn (stdClass $row): string => "{$row->name} {$row->type}")
            ->all();
        sort($changes);

        return $changes;
    }

    /**
     * @return array<string, list<array<string, mixed>>>
     */
    public static function snapshot(): array
    {
        return ['presence_changes' => self::changeRows(), ...StructureScenario::snapshot()];
    }

    /**
     * 公開 ID の代わりに使えない値。$case が下のどれでもなければ、$case をそのまま値にする
     */
    public static function wrongValue(string $case, string $table, string $publicId): string
    {
        $letters = implode('', range('a', 'z'));

        return match ($case) {
            '主キーの数字' => (string) self::idOf($table, $publicId),
            '存在しない公開 ID' => self::UNKNOWN_ID,
            '英字の大文字・小文字を入れ替えた値' => strtr($publicId, $letters.strtoupper($letters), strtoupper($letters).$letters),
            '20 文字' => substr($publicId, 0, 20),
            '22 文字' => $publicId.'0',
            // MySQL の ascii_bin は末尾の空白を無視して比べるので、DB の比較だけに任せると一致してしまう
            '末尾に半角スペース' => $publicId.' ',
            '日本語だけ' => '桃太郎',
            '日本語を含む 21 文字' => substr($publicId, 0, 20).'あ',
            default => $case,
        };
    }
}
