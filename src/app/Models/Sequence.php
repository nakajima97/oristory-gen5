<?php

namespace App\Models;

use Database\Factories\SequenceFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $public_id
 * @property int $story_id
 * @property int $line_id
 * @property string $summary
 * @property string|null $detail
 * @property int $sort_order
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 * @property-read Collection<int, Scene> $scenes
 * @property-read int|null $presence_changes_count
 * @property-read int|null $relationship_changes_count
 */
#[Fillable(['public_id', 'story_id', 'line_id', 'summary', 'detail', 'sort_order'])]
class Sequence extends Model
{
    /** @use HasFactory<SequenceFactory> */
    use HasFactory;

    /**
     * @return BelongsTo<Story, $this>
     */
    public function story(): BelongsTo
    {
        return $this->belongsTo(Story::class);
    }

    /**
     * @return BelongsTo<Line, $this>
     */
    public function line(): BelongsTo
    {
        return $this->belongsTo(Line::class);
    }

    /**
     * @return HasMany<Scene, $this> 時系列の順
     */
    public function scenes(): HasMany
    {
        return $this->hasMany(Scene::class)->orderBy('sort_order')->orderBy('id');
    }

    /**
     * @return HasMany<PresenceChange, $this> 中の単位の分は含まない
     */
    public function presenceChanges(): HasMany
    {
        return $this->hasMany(PresenceChange::class);
    }

    /**
     * @return HasMany<RelationshipChange, $this> 中の単位の分は含まない
     */
    public function relationshipChanges(): HasMany
    {
        return $this->hasMany(RelationshipChange::class);
    }
}
