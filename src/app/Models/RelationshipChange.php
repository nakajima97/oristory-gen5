<?php

namespace App\Models;

use Database\Factories\RelationshipChangeFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $public_id
 * @property int $story_id
 * @property int $source_character_id
 * @property int $target_character_id
 * @property int|null $line_id
 * @property int|null $sequence_id
 * @property int|null $scene_id
 * @property string|null $label
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Character $source
 * @property-read Character $target
 * @property-read Line|null $line
 * @property-read Sequence|null $sequence
 * @property-read Scene|null $scene
 */
#[Fillable(['public_id', 'story_id', 'source_character_id', 'target_character_id', 'line_id', 'sequence_id', 'scene_id', 'label'])]
class RelationshipChange extends Model
{
    /** @use HasFactory<RelationshipChangeFactory> */
    use HasFactory;

    /**
     * @return BelongsTo<Character, $this>
     */
    public function source(): BelongsTo
    {
        return $this->belongsTo(Character::class, 'source_character_id');
    }

    /**
     * @return BelongsTo<Character, $this>
     */
    public function target(): BelongsTo
    {
        return $this->belongsTo(Character::class, 'target_character_id');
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
