<?php

namespace App\Models;

use Database\Factories\CharacterFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Carbon;

/**
 * @property int $id
 * @property string $public_id
 * @property int $story_id
 * @property string $name
 * @property string|null $age_and_appearance
 * @property string|null $personality
 * @property string|null $goal
 * @property string|null $motivation
 * @property string|null $flaw
 * @property string|null $secret
 * @property string|null $backstory
 * @property string|null $speech_style
 * @property string|null $memo
 * @property Carbon|null $created_at
 * @property Carbon|null $updated_at
 */
#[Fillable([
    'public_id',
    'story_id',
    'name',
    'age_and_appearance',
    'personality',
    'goal',
    'motivation',
    'flaw',
    'secret',
    'backstory',
    'speech_style',
    'memo',
])]
class Character extends Model
{
    /** @use HasFactory<CharacterFactory> */
    use HasFactory;

    /**
     * @return BelongsTo<Story, $this>
     */
    public function story(): BelongsTo
    {
        return $this->belongsTo(Story::class);
    }
}
