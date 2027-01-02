<?php

namespace Tests\Feature\RelationshipMap;

use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Testing\TestResponse;
use InvalidArgumentException;
use stdClass;
use Tests\Feature\RelationshipMap\RelationshipMapScenario as Map;
use Tests\TestCase;

/**
 * RelationshipMapScenario の前提のデータに、関係の記録を足したもの。
 * A の作品「桃太郎」の関係の記録は、合意した期待値の表のとおり
 */
final class RelationshipScenario
{
    public const DEBT_AT_START = 'R4kWm8ZxQa2SdEr6TfYh1';

    public const FOSTER_AT_DEPARTURE = 'R7pLo3KiJu9HyGt5FrDe2';

    public const FRIENDSHIP_AT_DEPARTURE = 'R1aQz6WsXe3DcRf8VtGb5';

    public const DEBT_AT_RUMOR = 'R9nHy2MjUk7IlOp4QwEr3';

    public const WARINESS_AT_COMPANIONS = 'R3vFr5TgBn1HyMj6KuIl8';

    public const LOYALTY_AT_MEET_DOG = 'R6xSw9EdCr4FvTg2ByHn7';

    public const TRUST_AT_MEET_DOG = 'R2zAq7XsWc5DeVf3RbGt9';

    public const LOYALTY_ENDS_AT_PART_DOG = 'R8mJu4NhBy6GtVf1CrDx5';

    public const CONQUEST_AT_BATTLE = 'R5oKi1LpZa8QxSw7EdCv4';

    public const CONTEMPT_AT_BATTLE = 'R0bGt3HnYj5MuKi9LoPz6';

    public const LOYALTY_ENDS_AT_BATTLE = 'R7cDe6RfVt2GbHy4NjMu8';

    public const CONQUEST_ENDS_AT_HOMECOMING = 'R4qWe9AsDz1XcFr5TgVb3';

    public const GRATITUDE_AT_HOMECOMING = 'R1yUi5HjKn8BmOp2LzQa7';

    public const OTHER_STORY_SECOND_CHARACTER_ID = 'a3MnBv9CxZl5KjHg1FdSa';

    public const OTHER_STORY_RELATIONSHIP_ID = 'b6PoIu2YtRe8WqLk4JhGf';

    public const SECOND_CHARACTER_ID_OF_B = 'c9LkJh4GfDs1AqWe7RtYu';

    public const RELATIONSHIP_ID_OF_B = 'd2ZxCv6BnMq9WeRt3YuIo';

    /**
     * 追加した順と、時系列の順・関係元や関係先の登録順をずらしている。同じ位置の中の記録は、表に書かれた順に追加する
     */
    public static function create(): Map
    {
        $scenario = Map::create();

        self::insertRelationship(self::CONQUEST_ENDS_AT_HOMECOMING, Map::HOMECOMING, Map::MOMOTARO, Map::OGRE, null);
        self::insertRelationship(self::LOYALTY_AT_MEET_DOG, Map::MEET_DOG, Map::DOG, Map::MOMOTARO, '忠誠');
        self::insertRelationship(self::CONQUEST_AT_BATTLE, Map::BATTLE, Map::MOMOTARO, Map::OGRE, '討伐');
        self::insertRelationship(self::GRATITUDE_AT_HOMECOMING, Map::HOMECOMING, Map::MOMOTARO, Map::GRANDFATHER, '感謝');
        self::insertRelationship(self::CONTEMPT_AT_BATTLE, Map::BATTLE, Map::OGRE, Map::MOMOTARO, '侮り');
        self::insertRelationship(self::LOYALTY_ENDS_AT_PART_DOG, Map::PART_DOG, Map::DOG, Map::MOMOTARO, null);
        self::insertRelationship(self::TRUST_AT_MEET_DOG, Map::MEET_DOG, Map::MOMOTARO, Map::DOG, '信頼');
        self::insertRelationship(self::WARINESS_AT_COMPANIONS, Map::COMPANIONS, Map::DOG, Map::MOMOTARO, '警戒');
        self::insertRelationship(self::LOYALTY_ENDS_AT_BATTLE, Map::BATTLE, Map::DOG, Map::MOMOTARO, null);
        self::insertRelationship(self::FOSTER_AT_DEPARTURE, Map::DEPARTURE, Map::GRANDFATHER, Map::MOMOTARO, '育ての親');
        self::insertRelationship(self::DEBT_AT_RUMOR, Map::RUMOR, Map::MOMOTARO, Map::GRANDFATHER, '恩義');
        self::insertRelationship(self::FRIENDSHIP_AT_DEPARTURE, Map::DEPARTURE, Map::MOMOTARO, Map::DOG, '友情');
        self::insertRelationship(self::DEBT_AT_START, Map::START, Map::MOMOTARO, Map::GRANDFATHER, '恩義');

        foreach ([
            [Map::OTHER_STORY_ID, Map::OTHER_STORY_CHARACTER_ID, self::OTHER_STORY_SECOND_CHARACTER_ID, self::OTHER_STORY_RELATIONSHIP_ID],
            [Map::STORY_ID_OF_B, Map::CHARACTER_ID_OF_B, self::SECOND_CHARACTER_ID_OF_B, self::RELATIONSHIP_ID_OF_B],
        ] as [$story, $source, $target, $publicId]) {
            Map::insertCharacter(Map::idOf('stories', $story), $target, '2 人目の人物');
            self::insertRelationship($publicId, Map::START, $source, $target, '知り合い');
        }

        return $scenario;
    }

    /**
     * 関係元の人物の作品の記録として入れる
     *
     * @param  string|null  $label  関係の終わりなら null
     */
    public static function insertRelationship(string $publicId, string $position, string $source, string $target, ?string $label): void
    {
        $sourceRow = DB::table('characters')->where('public_id', $source)->first();

        self::insertRelationshipRow([
            'public_id' => $publicId,
            'story_id' => $sourceRow->story_id,
            'source_character_id' => $sourceRow->id,
            'target_character_id' => Map::idOf('characters', $target),
            ...Map::positionColumns($position),
            'label' => $label,
        ]);
    }

    /**
     * @param  array<string, mixed>  $row
     */
    public static function insertRelationshipRow(array $row): void
    {
        DB::table('relationship_changes')->insert([
            ...$row,
            'created_at' => Carbon::now()->subDay(),
            'updated_at' => Carbon::now()->subDay(),
        ]);
    }

    /**
     * @return array<string, string>
     */
    public static function setting(
        string $position = Map::DECISION,
        string $source = Map::MOMOTARO,
        string $target = Map::OGRE,
        string $label = '因縁',
    ): array {
        return ['position' => $position, 'type' => 'set', 'source' => $source, 'target' => $target, 'label' => $label];
    }

    /**
     * @return array<string, string>
     */
    public static function ending(
        string $position = Map::DECISION,
        string $source = Map::MOMOTARO,
        string $target = Map::OGRE,
    ): array {
        return ['position' => $position, 'type' => 'end', 'source' => $source, 'target' => $target];
    }

    /**
     * @param  array<string, mixed>|null  $payload
     */
    public static function store(TestCase $test, ?array $payload = null, string $story = Map::STORY_ID): TestResponse
    {
        return $test
            ->from(Map::mapPath(Map::DEPARTURE))
            ->post('/stories/'.rawurlencode($story).'/relationship-changes', $payload ?? self::setting());
    }

    public static function destroy(
        TestCase $test,
        string $change = self::CONQUEST_AT_BATTLE,
        string $story = Map::STORY_ID,
    ): TestResponse {
        return $test
            ->from(Map::mapPath(Map::DEPARTURE))
            ->delete('/stories/'.rawurlencode($story).'/relationship-changes/'.rawurlencode($change));
    }

    /**
     * 作品のほかは正しい値で送る。B の作品には、B の位置・人物・記録を送る
     *
     * @param  string  $action  store・destroy
     */
    public static function send(TestCase $test, string $action, string $story = Map::STORY_ID): TestResponse
    {
        $ofB = $story === Map::STORY_ID_OF_B;

        return match ($action) {
            'store' => self::store($test, $ofB
                ? self::setting(Map::LINE_ID_OF_B, Map::CHARACTER_ID_OF_B, self::SECOND_CHARACTER_ID_OF_B)
                : null, $story),
            'destroy' => self::destroy($test, $ofB ? self::RELATIONSHIP_ID_OF_B : self::CONQUEST_AT_BATTLE, $story),
            default => throw new InvalidArgumentException($action),
        };
    }

    /**
     * 選んだ位置の関係と記録を、人物の名前で読み取る
     *
     * @return array{shown: list<string>, hidden: int, ended: list<string>, changes: list<string>}
     */
    public static function figure(TestCase $test, string $position, string $story = Map::STORY_ID): array
    {
        $props = Map::props($test, $position, $story);
        $names = array_column($props['presentCharacters'], 'name', 'publicId');

        return [
            'shown' => array_map(
                fn (array $relationship): string => "{$names[$relationship['sourcePublicId']]}→{$names[$relationship['targetPublicId']]}「{$relationship['label']}」"
                    .($relationship['changedHere'] ? '太' : ''),
                $props['relationships'],
            ),
            'hidden' => $props['hiddenRelationshipCount'],
            'ended' => array_map(
                fn (array $ended): string => "{$ended['sourceName']}→{$ended['targetName']}「{$ended['label']}」",
                $props['endedRelationships'],
            ),
            'changes' => array_map(self::describe(...), $props['relationshipChanges']),
        ];
    }

    /**
     * @param  array<string, mixed>  $change
     */
    private static function describe(array $change): string
    {
        $state = fn (?string $label): string => $label === null ? '終わり' : "「{$label}」";
        $overriddenBy = $change['overriddenBy'];

        return "{$change['sourceName']}→{$change['targetName']}{$state($change['label'])}"
            .($change['isEffective'] ? '' : '（効いていない）')
            .($overriddenBy === null ? '' : "（中の「{$overriddenBy['position']['summary']}」で{$state($overriddenBy['label'])}）")
            .($change['absentCharacterNames'] === [] ? '' : '（'.implode('と', $change['absentCharacterNames']).'が登場していない）');
    }

    /**
     * @return list<array<string, mixed>>
     */
    public static function relationshipRows(): array
    {
        return DB::table('relationship_changes')
            ->orderBy('id')
            ->get()
            ->map(fn (stdClass $row): array => (array) $row)
            ->all();
    }

    /**
     * @param  list<string>  $removed
     * @return list<array<string, mixed>>
     */
    public static function relationshipRowsWithout(array $removed): array
    {
        return array_values(array_filter(
            self::relationshipRows(),
            fn (array $row): bool => ! in_array($row['public_id'], $removed, true),
        ));
    }

    /**
     * 増えた行が、送った内容の 1 行だけで、ほかの行は変わっていないことを確かめる
     *
     * @param  list<array<string, mixed>>  $others  変わらないはずの行
     * @param  array<string, string>  $payload
     */
    public static function expectOnlyAdded(array $others, array $payload, ?string $label): void
    {
        $publicIds = array_column($others, 'public_id');
        $isOther = fn (array $row): bool => in_array($row['public_id'], $publicIds, true);
        $rows = self::relationshipRows();
        $added = array_values(array_filter($rows, fn (array $row): bool => ! $isOther($row)));

        expect(array_values(array_filter($rows, $isOther)))->toBe($others);
        expect($added)->toHaveCount(1);
        expect($added[0])->toMatchArray([
            'story_id' => Map::idOf('stories', Map::STORY_ID),
            'source_character_id' => Map::idOf('characters', $payload['source']),
            'target_character_id' => Map::idOf('characters', $payload['target']),
            'line_id' => null,
            'sequence_id' => null,
            'scene_id' => null,
            ...Map::positionColumns($payload['position']),
            'label' => $label,
        ]);
    }

    /**
     * @return array<string, list<array<string, mixed>>>
     */
    public static function snapshot(): array
    {
        return ['relationship_changes' => self::relationshipRows(), ...Map::snapshot()];
    }
}
