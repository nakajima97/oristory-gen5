<?php

namespace App\Models;

use Database\Factories\PresenceChangeFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $public_id
 * @property int $story_id
 * @property int $character_id
 * @property int|null $line_id
 * @property int|null $sequence_id
 * @property int|null $scene_id
 * @property 'entrance'|'exit' $type
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Character $character
 * @property-read Line|null $line
 * @property-read Sequence|null $sequence
 * @property-read Scene|null $scene
 */
#[Fillable(['public_id', 'story_id', 'character_id', 'line_id', 'sequence_id', 'scene_id', 'type'])]
class PresenceChange extends Model
{
    /** @use HasFactory<PresenceChangeFactory> */
    use HasFactory;

    /**
     * @return BelongsTo<Character, $this>
     */
    public function character(): BelongsTo
    {
        return $this->belongsTo(Character::class);
    }

    /**
     * @return BelongsTo<Line, $this>
     */
    public function line(): BelongsTo
    {
        return $this->belongsTo(Line::class);
    }

    /**
     * @return BelongsTo<Sequence, $this>
     */
    public function sequence(): BelongsTo
    {
        return $this->belongsTo(Sequence::class);
    }

    /**
     * @return BelongsTo<Scene, $this>
     */
    public function scene(): BelongsTo
    {
        return $this->belongsTo(Scene::class);
    }
}
