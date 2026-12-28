<?php

namespace Tests\Feature\Motif;

use App\Models\Story;
use App\Models\User;
use Database\Factories\MotifFactory;
use Database\Factories\StoryFactory;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Testing\TestResponse;
use InvalidArgumentException;
use stdClass;
use Tests\TestCase;

/**
 * 共通の前提のデータ: ユーザー A・B と、それぞれの作品とモチーフ。A は作品を 2 つ持ち、どちらにもモチーフがある
 */
final class MotifScenario
{
    public const STORY_ID = 'q7RkZ2mWc9TbX4LpVn8Ys';

    public const MOTIF_ID = 'K8vMd3XqTf6RzN1sLb5Yw';

    public const OTHER_STORY_MOTIF_ID = 'e2HgPu7JcW9aQx4VoZk0B';

    public const STORY_ID_OF_B = 'B3hNfJ6sUe1GdKw5QaMx0';

    public const MOTIF_ID_OF_B = 'S5nRt1CyEi8DmU6jGf3Lp';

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
            [$story, self::MOTIF_ID, '星屑', '町へ散った、光る欠片。'],
            [$otherStory, self::OTHER_STORY_MOTIF_ID, '消えかけの灯り', '港の灯台。'],
            [$storyOfB, self::MOTIF_ID_OF_B, '余白のある紙', 'Bの説明'],
        ] as [$owner, $publicId, $name, $description]) {
            MotifFactory::new()->create([
                'story_id' => $owner->id,
                'public_id' => $publicId,
                'name' => $name,
                'description' => $description,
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
        return '/stories/'.rawurlencode($story).'/motifs';
    }

    /**
     * @param  array<string, mixed>  $payload
     */
    public static function send(
        TestCase $test,
        string $action,
        string $story = self::STORY_ID,
        string $motif = self::MOTIF_ID,
        array $payload = ['name' => '新しい名前', 'description' => '新しい説明'],
    ): TestResponse {
        $list = self::listPath($story);
        $item = $list.'/'.rawurlencode($motif);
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
    public static function motifRows(): array
    {
        return DB::table('motifs')
            ->orderBy('id')
            ->get(['id', 'public_id', 'story_id', 'name', 'description'])
            ->map(fn (stdClass $row): array => (array) $row)
            ->all();
    }

    /**
     * @return array{motifs: list<array<string, mixed>>, storyUpdatedAt: array<int, string>}
     */
    public static function snapshot(): array
    {
        return [
            'motifs' => self::motifRows(),
            'storyUpdatedAt' => DB::table('stories')->orderBy('id')->pluck('updated_at', 'id')->all(),
        ];
    }
}
