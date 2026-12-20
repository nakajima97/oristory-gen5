<?php

use App\Http\Controllers\Story\StoryIndexController;
use Illuminate\Support\Facades\Route;

Route::middleware('auth')->group(function () {
    Route::redirect('/', '/stories')->name('home');
    Route::get('/stories', StoryIndexController::class)->name('stories.index');
});
