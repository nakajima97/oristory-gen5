<?php

namespace App\Models;

use Database\Factories\SceneFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $public_id
 * @property int $story_id
 * @property int $sequence_id
 * @property string $summary
 * @property string|null $detail
 * @property int $sort_order
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read int|null $presence_changes_count
 * @property-read int|null $relationship_changes_count
 */
#[Fillable(['public_id', 'story_id', 'sequence_id', 'summary', 'detail', 'sort_order'])]
class Scene extends Model
{
    /** @use HasFactory<SceneFactory> */
    use HasFactory;

    /**
     * @return BelongsTo<Story, $this>
     */
    public function story(): BelongsTo
    {
        return $this->belongsTo(Story::class);
    }

    /**
     * @return BelongsTo<Sequence, $this>
     */
    public function sequence(): BelongsTo
    {
        return $this->belongsTo(Sequence::class);
    }

    /**
     * @return HasMany<PresenceChange, $this>
     */
    public function presenceChanges(): HasMany
    {
        return $this->hasMany(PresenceChange::class);
    }

    /**
     * @return HasMany<RelationshipChange, $this>
     */
    public function relationshipChanges(): HasMany
    {
        return $this->hasMany(RelationshipChange::class);
    }
}
