<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // presence_changes から組で参照される
        Schema::table('characters', function (Blueprint $table) {
            $table->unique(['id', 'story_id']);
        });
        Schema::table('scenes', function (Blueprint $table) {
            $table->unique(['id', 'story_id']);
        });
    }

    public function down(): void
    {
        Schema::table('scenes', function (Blueprint $table) {
            $table->dropUnique(['id', 'story_id']);
        });
        Schema::table('characters', function (Blueprint $table) {
            $table->dropUnique(['id', 'story_id']);
        });
    }
};
