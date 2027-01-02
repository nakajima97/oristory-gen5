<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('lines', function (Blueprint $table) {
            $table->id();
            $table->char('public_id', 21)->charset('ascii')->collation('ascii_bin')->unique();
            $table->foreignId('story_id')->constrained()->cascadeOnDelete();
            $table->string('summary');
            $table->text('detail')->nullable();
            $table->unsignedInteger('sort_order');
            $table->timestamps();

            $table->index(['story_id', 'sort_order']);
            // sequences から組で参照される
            $table->unique(['id', 'story_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('lines');
    }
};
