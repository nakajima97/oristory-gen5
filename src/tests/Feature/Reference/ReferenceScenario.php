<?php

namespace Tests\Feature\Reference;

use App\Models\Story;
use App\Models\User;
use Database\Factories\ReferenceFactory;
use Database\Factories\StoryFactory;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Testing\TestResponse;
use InvalidArgumentException;
use stdClass;
use Tests\TestCase;

/**
 * 共通の前提のデータ: ユーザー A・B と、それぞれの作品と参考文献。A は作品を 2 つ持ち、どちらにも参考文献がある
 */
final class ReferenceScenario
{
    public const STORY_ID = 'q7RkZ2mWc9TbX4LpVn8Ys';

    public const REFERENCE_ID = 'K8vMd3XqTf6RzN1sLb5Yw';

    public const OTHER_STORY_REFERENCE_ID = 'e2HgPu7JcW9aQx4VoZk0B';

    public const STORY_ID_OF_B = 'B3hNfJ6sUe1GdKw5QaMx0';

    public const REFERENCE_ID_OF_B = 'S5nRt1CyEi8DmU6jGf3Lp';

    public const SAVED = [
        'title' => '灯台守の記録',
        'author' => '海野 灯',
        'source' => "港町書房、2019年、p.42-58\nhttps://example.com/books/lighthouse",
        'memo' => '灯台守の一日の流れが詳しい。',
    ];

    private function __construct(
        public readonly User $userA,
        public readonly User $userB,
        public readonly Story $story,
    ) {}

    public static function create(): self
    {
        $userA = User::factory()->create();
        $userB = User::factory()->create();
        $story = self::storyUpdatedYesterday($userA, '星降る街の記録', self::STORY_ID);
        $otherStory = self::storyUpdatedYesterday($userA, '海辺の図書館', 't9PzCv4RyL7oHi2EgFb8D');
        $storyOfB = self::storyUpdatedYesterday($userB, 'Bの作品', self::STORY_ID_OF_B);

        foreach ([
            [$story, self::REFERENCE_ID, self::SAVED],
            [$otherStory, self::OTHER_STORY_REFERENCE_ID, [
                'title' => '流星群の観測ガイド',
                'author' => '星空観測の会',
                'source' => 'https://example.com/meteor/guide',
                'memo' => '観測の手順。',
            ]],
            [$storyOfB, self::REFERENCE_ID_OF_B, [
                'title' => 'Bの資料',
                'author' => 'Bの著者',
                'source' => 'Bの出典',
                'memo' => 'Bのメモ',
            ]],
        ] as [$owner, $publicId, $attributes]) {
            ReferenceFactory::new()->create([
                'story_id' => $owner->id,
                'public_id' => $publicId,
                ...$attributes,
            ]);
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

    public static function listPath(string $story = self::STORY_ID): string
    {
        return '/stories/'.rawurlencode($story).'/references';
    }

    /**
     * @param  array<string, mixed>  $payload
     */
    public static function send(
        TestCase $test,
        string $action,
        string $story = self::STORY_ID,
        string $reference = self::REFERENCE_ID,
        array $payload = [
            'title' => '新しいタイトル',
            'author' => '新しい著者',
            'source' => '新しい出典',
            'memo' => '新しいメモ',
        ],
    ): TestResponse {
        $list = self::listPath($story);
        $item = $list.'/'.rawurlencode($reference);
        $test->from(self::listPath());

        return match ($action) {
            'index' => $test->get($list),
            'store' => $test->post($list, $payload),
            'update' => $test->put($item, $payload),
            'destroy' => $test->delete($item),
            default => throw new InvalidArgumentException($action),
        };
    }

    /**
     * @return list<array<string, mixed>>
     */
    public static function referenceRows(): array
    {
        return DB::table('references')
            ->orderBy('id')
            ->get(['id', 'public_id', 'story_id', 'title', 'author', 'source', 'memo'])
            ->map(fn (stdClass $row): array => (array) $row)
            ->all();
    }

    /**
     * @return array{references: list<array<string, mixed>>, storyUpdatedAt: array<int, string>}
     */
    public static function snapshot(): array
    {
        return [
            'references' => self::referenceRows(),
            'storyUpdatedAt' => DB::table('stories')->orderBy('id')->pluck('updated_at', 'id')->all(),
        ];
    }
}
