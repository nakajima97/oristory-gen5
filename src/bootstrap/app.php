<?php

use App\Domain\Character\CharacterNotFoundException;
use App\Domain\Location\LocationNotFoundException;
use App\Domain\Motif\MotifNotFoundException;
use App\Domain\Reference\ReferenceNotFoundException;
use App\Domain\RelationshipMap\PositionNotFoundException;
use App\Domain\RelationshipMap\PresenceChangeNotFoundException;
use App\Domain\RelationshipMap\RelationshipChangeNotFoundException;
use App\Domain\Story\StoryNotFoundException;
use App\Domain\Structure\LineNotFoundException;
use App\Domain\Structure\SceneNotFoundException;
use App\Domain\Structure\SequenceNotFoundException;
use App\Domain\Term\TermNotFoundException;
use App\Http\Middleware\HandleInertiaRequests;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;
use Illuminate\Http\Request;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api/*') || $request->expectsJson(),
        );

        $exceptions->map(
            StoryNotFoundException::class,
            fn (StoryNotFoundException $e) => new NotFoundHttpException(previous: $e),
        );

        $exceptions->map(
            LocationNotFoundException::class,
            fn (LocationNotFoundException $e) => new NotFoundHttpException(previous: $e),
        );

        $exceptions->map(
            MotifNotFoundException::class,
            fn (MotifNotFoundException $e) => new NotFoundHttpException(previous: $e),
        );

        $exceptions->map(
            CharacterNotFoundException::class,
            fn (CharacterNotFoundException $e) => new NotFoundHttpException(previous: $e),
        );

        $exceptions->map(
            TermNotFoundException::class,
            fn (TermNotFoundException $e) => new NotFoundHttpException(previous: $e),
        );

        $exceptions->map(
            ReferenceNotFoundException::class,
            fn (ReferenceNotFoundException $e) => new NotFoundHttpException(previous: $e),
        );

        $exceptions->map(
            LineNotFoundException::class,
            fn (LineNotFoundException $e) => new NotFoundHttpException(previous: $e),
        );

        $exceptions->map(
            SequenceNotFoundException::class,
            fn (SequenceNotFoundException $e) => new NotFoundHttpException(previous: $e),
        );

        $exceptions->map(
            SceneNotFoundException::class,
            fn (SceneNotFoundException $e) => new NotFoundHttpException(previous: $e),
        );

        $exceptions->map(
            PositionNotFoundException::class,
            fn (PositionNotFoundException $e) => new NotFoundHttpException(previous: $e),
        );

        $exceptions->map(
            PresenceChangeNotFoundException::class,
            fn (PresenceChangeNotFoundException $e) => new NotFoundHttpException(previous: $e),
        );

        $exceptions->map(
            RelationshipChangeNotFoundException::class,
            fn (RelationshipChangeNotFoundException $e) => new NotFoundHttpException(previous: $e),
        );
    })->create();
