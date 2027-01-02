<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('relationship_changes', function (Blueprint $table) {
            $table->id();
            $table->char('public_id', 21)->charset('ascii')->collation('ascii_bin')->unique();
            $table->foreignId('story_id');
            $table->foreignId('source_character_id');
            $table->foreignId('target_character_id');
            // 記録した位置。入るのは 3 つのうち 1 つまでで、すべて null なら物語の始まり
            $table->foreignId('line_id')->nullable();
            $table->foreignId('sequence_id')->nullable();
            $table->foreignId('scene_id')->nullable();
            // null なら関係の終わり
            $table->string('label')->nullable();
            $table->timestamps();

            // 別の作品の人物や単位につなげられないよう、story_id と組で参照する
            $table->foreign(['source_character_id', 'story_id'])->references(['id', 'story_id'])->on('characters')->cascadeOnDelete();
            $table->foreign(['target_character_id', 'story_id'])->references(['id', 'story_id'])->on('characters')->cascadeOnDelete();
            $table->foreign(['line_id', 'story_id'])->references(['id', 'story_id'])->on('lines')->cascadeOnDelete();
            $table->foreign(['sequence_id', 'story_id'])->references(['id', 'story_id'])->on('sequences')->cascadeOnDelete();
            $table->foreign(['scene_id', 'story_id'])->references(['id', 'story_id'])->on('scenes')->cascadeOnDelete();
            $table->index('story_id');

            // 物語の始まりの記録は、単位がすべて null なのでこの制約では重複を防げない。
            // 自動で付く名前は MySQL の上限の 64 文字を超える
            $table->unique(['source_character_id', 'target_character_id', 'line_id'], 'relationship_changes_direction_line_unique');
            $table->unique(['source_character_id', 'target_character_id', 'sequence_id'], 'relationship_changes_direction_sequence_unique');
            $table->unique(['source_character_id', 'target_character_id', 'scene_id'], 'relationship_changes_direction_scene_unique');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('relationship_changes');
    }
};
