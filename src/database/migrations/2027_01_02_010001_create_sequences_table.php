<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sequences', function (Blueprint $table) {
            $table->id();
            $table->char('public_id', 21)->charset('ascii')->collation('ascii_bin')->unique();
            $table->foreignId('story_id');
            $table->foreignId('line_id');
            $table->string('summary');
            $table->text('detail')->nullable();
            $table->unsignedInteger('sort_order');
            $table->timestamps();

            // 別の作品のラインにつなげられないよう、story_id と組で参照する
            $table->foreign(['line_id', 'story_id'])->references(['id', 'story_id'])->on('lines')->cascadeOnDelete();
            $table->index(['line_id', 'sort_order']);
            // scenes から組で参照される
            $table->unique(['id', 'story_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sequences');
    }
};
