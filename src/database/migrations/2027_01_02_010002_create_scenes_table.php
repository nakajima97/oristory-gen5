<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('scenes', function (Blueprint $table) {
            $table->id();
            $table->char('public_id', 21)->charset('ascii')->collation('ascii_bin')->unique();
            $table->foreignId('story_id')->constrained()->cascadeOnDelete();
            $table->foreignId('sequence_id');
            $table->string('summary');
            $table->text('detail')->nullable();
            $table->unsignedInteger('sort_order');
            $table->timestamps();

            // 別の作品のシークエンスにつなげられないよう、story_id と組で参照する
            $table->foreign(['sequence_id', 'story_id'])->references(['id', 'story_id'])->on('sequences')->cascadeOnDelete();
            $table->index(['sequence_id', 'sort_order']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('scenes');
    }
};
