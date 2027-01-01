<?php

use App\Http\Controllers\Character\CharacterCreateController;
use App\Http\Controllers\Character\CharacterIndexController;
use App\Http\Controllers\Character\CharacterShowController;
use App\Http\Controllers\Character\CharacterStoreController;
use App\Http\Controllers\Character\CharacterUpdateController;
use App\Http\Controllers\Era\EraShowController;
use App\Http\Controllers\Era\EraUpdateController;
use App\Http\Controllers\Location\LocationCreateController;
use App\Http\Controllers\Location\LocationEditController;
use App\Http\Controllers\Location\LocationIndexController;
use App\Http\Controllers\Location\LocationStoreController;
use App\Http\Controllers\Location\LocationUpdateController;
use App\Http\Controllers\Motif\MotifDestroyController;
use App\Http\Controllers\Motif\MotifIndexController;
use App\Http\Controllers\Motif\MotifStoreController;
use App\Http\Controllers\Motif\MotifUpdateController;
use App\Http\Controllers\Story\StoryIndexController;
use App\Http\Controllers\Story\StoryShowController;
use App\Http\Controllers\Story\StoryStoreController;
use App\Http\Controllers\Term\TermDestroyController;
use App\Http\Controllers\Term\TermIndexController;
use App\Http\Controllers\Term\TermStoreController;
use App\Http\Controllers\Term\TermUpdateController;
use App\Http\Controllers\Theme\ThemeShowController;
use App\Http\Controllers\Theme\ThemeUpdateController;
use Illuminate\Support\Facades\Route;

Route::middleware('auth')->group(function () {
    Route::redirect('/', '/stories')->name('home');
    Route::get('/stories', StoryIndexController::class)->name('stories.index');
    Route::post('/stories', StoryStoreController::class)->name('stories.store');
    // {story} の形式をルートの制約で弾くと auth より先に 404 になり、未ログインでもログイン画面へ移動しなくなる
    Route::get('/stories/{story}', StoryShowController::class)->name('stories.show');
    Route::get('/stories/{story}/theme', ThemeShowController::class)->name('stories.theme.show');
    Route::put('/stories/{story}/theme', ThemeUpdateController::class)->name('stories.theme.update');
    Route::get('/stories/{story}/era', EraShowController::class)->name('stories.era.show');
    Route::put('/stories/{story}/era', EraUpdateController::class)->name('stories.era.update');
    Route::get('/stories/{story}/locations', LocationIndexController::class)->name('stories.locations.index');
    Route::get('/stories/{story}/locations/create', LocationCreateController::class)->name('stories.locations.create');
    Route::post('/stories/{story}/locations', LocationStoreController::class)->name('stories.locations.store');
    Route::get('/stories/{story}/locations/{location}/edit', LocationEditController::class)->name('stories.locations.edit');
    Route::put('/stories/{story}/locations/{location}', LocationUpdateController::class)->name('stories.locations.update');
    Route::get('/stories/{story}/motifs', MotifIndexController::class)->name('stories.motifs.index');
    Route::post('/stories/{story}/motifs', MotifStoreController::class)->name('stories.motifs.store');
    Route::put('/stories/{story}/motifs/{motif}', MotifUpdateController::class)->name('stories.motifs.update');
    Route::delete('/stories/{story}/motifs/{motif}', MotifDestroyController::class)->name('stories.motifs.destroy');
    Route::get('/stories/{story}/characters', CharacterIndexController::class)->name('stories.characters.index');
    Route::get('/stories/{story}/characters/create', CharacterCreateController::class)->name('stories.characters.create');
    Route::post('/stories/{story}/characters', CharacterStoreController::class)->name('stories.characters.store');
    Route::get('/stories/{story}/characters/{character}', CharacterShowController::class)->name('stories.characters.show');
    Route::put('/stories/{story}/characters/{character}', CharacterUpdateController::class)->name('stories.characters.update');
    Route::get('/stories/{story}/terms', TermIndexController::class)->name('stories.terms.index');
    Route::post('/stories/{story}/terms', TermStoreController::class)->name('stories.terms.store');
    Route::put('/stories/{story}/terms/{term}', TermUpdateController::class)->name('stories.terms.update');
    Route::delete('/stories/{story}/terms/{term}', TermDestroyController::class)->name('stories.terms.destroy');
});
