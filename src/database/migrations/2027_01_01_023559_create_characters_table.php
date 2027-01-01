<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('characters', function (Blueprint $table) {
            $table->id();
            $table->char('public_id', 21)->charset('ascii')->collation('ascii_bin')->unique();
            $table->foreignId('story_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->text('age_and_appearance')->nullable();
            $table->text('personality')->nullable();
            $table->text('goal')->nullable();
            $table->text('motivation')->nullable();
            $table->text('flaw')->nullable();
            $table->text('secret')->nullable();
            $table->text('backstory')->nullable();
            $table->text('speech_style')->nullable();
            $table->text('memo')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('characters');
    }
};
