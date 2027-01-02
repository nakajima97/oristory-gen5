<?php

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Support\Facades\DB;
use Tests\Feature\RelationshipMap\RelationshipMapScenario as Map;

beforeEach(function () {
    $this->withoutVite();
});

/**
 * @param  list<array<string, mixed>>  $lines
 * @return list<string> 時系列の順
 */
function positionsOf(array $lines): array
{
    $positions = [Map::START];

    foreach ($lines as $line) {
        $positions[] = $line['publicId'];

        foreach ($line['sequences'] as $sequence) {
            array_push($positions, $sequence['publicId'], ...array_column($sequence['scenes'], 'publicId'));
        }
    }

    return $positions;
}

test('seed を流すと、少なくとも 1 つの作品に、関係の始まり・変化・終わりの記録が入り、関係が図に出る位置がある', function () {
    $this->seed(DatabaseSeeder::class);

    $satisfied = [];

    foreach (DB::table('stories')->get() as $story) {
        $this->actingAs(User::query()->findOrFail($story->user_id));
        $labels = [];
        $found = [];

        foreach (positionsOf(Map::props($this, story: $story->public_id)['lines']) as $position) {
            $props = Map::props($this, $position, $story->public_id);

            if ($props['relationships'] !== []) {
                $found['図に出る'] = true;
            }

            foreach ($props['relationshipChanges'] as $change) {
                $direction = "{$change['sourceName']}→{$change['targetName']}";
                $previous = $labels[$direction] ?? null;
                $labels[$direction] = $change['label'];

                if ($previous !== $change['label']) {
                    $found[match (true) {
                        $previous === null => '始まり',
                        $change['label'] === null => '終わり',
                        default => '変化',
                    }] = true;
                }
            }
        }

        if (count($found) === 4) {
            $satisfied[] = $story->public_id;
        }
    }

    expect($satisfied)->not->toBeEmpty();
});
