<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('presence_changes', function (Blueprint $table) {
            $table->id();
            $table->char('public_id', 21)->charset('ascii')->collation('ascii_bin')->unique();
            $table->foreignId('story_id');
            $table->foreignId('character_id');
            // 記録した位置。入るのは 3 つのうち 1 つまでで、すべて null なら物語の始まり
            $table->foreignId('line_id')->nullable();
            $table->foreignId('sequence_id')->nullable();
            $table->foreignId('scene_id')->nullable();
            $table->enum('type', ['entrance', 'exit']);
            $table->timestamps();

            // 別の作品の人物や単位につなげられないよう、story_id と組で参照する
            $table->foreign(['character_id', 'story_id'])->references(['id', 'story_id'])->on('characters')->cascadeOnDelete();
            $table->foreign(['line_id', 'story_id'])->references(['id', 'story_id'])->on('lines')->cascadeOnDelete();
            $table->foreign(['sequence_id', 'story_id'])->references(['id', 'story_id'])->on('sequences')->cascadeOnDelete();
            $table->foreign(['scene_id', 'story_id'])->references(['id', 'story_id'])->on('scenes')->cascadeOnDelete();
            $table->index('story_id');

            // 物語の始まりの記録は、単位がすべて null なのでこの制約では重複を防げない
            $table->unique(['character_id', 'line_id']);
            $table->unique(['character_id', 'sequence_id']);
            $table->unique(['character_id', 'scene_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('presence_changes');
    }
};
