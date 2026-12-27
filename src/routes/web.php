<?php

use App\Http\Controllers\Story\StoryIndexController;
use App\Http\Controllers\Story\StoryShowController;
use App\Http\Controllers\Story\StoryStoreController;
use App\Http\Controllers\Theme\ThemeShowController;
use App\Http\Controllers\Theme\ThemeUpdateController;
use Illuminate\Support\Facades\Route;

Route::middleware('auth')->group(function () {
    Route::redirect('/', '/stories')->name('home');
    Route::get('/stories', StoryIndexController::class)->name('stories.index');
    Route::post('/stories', StoryStoreController::class)->name('stories.store');
    Route::get('/stories/{story}', StoryShowController::class)->name('stories.show');
    Route::get('/stories/{story}/theme', ThemeShowController::class)->name('stories.theme.show');
    Route::put('/stories/{story}/theme', ThemeUpdateController::class)->name('stories.theme.update');
});
