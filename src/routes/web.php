<?php

use App\Http\Controllers\Story\StoryIndexController;
use App\Http\Controllers\Story\StoryShowController;
use App\Http\Controllers\Story\StoryStoreController;
use Illuminate\Support\Facades\Route;

Route::middleware('auth')->group(function () {
    Route::redirect('/', '/stories')->name('home');
    Route::get('/stories', StoryIndexController::class)->name('stories.index');
    Route::post('/stories', StoryStoreController::class)->name('stories.store');
    Route::get('/stories/{story}', StoryShowController::class)->name('stories.show');
});
