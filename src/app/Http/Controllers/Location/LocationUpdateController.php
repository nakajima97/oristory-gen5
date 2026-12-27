<?php

namespace App\Http\Controllers\Location;

use App\Application\Location\UpdateLocationUseCase;
use App\Http\Controllers\Controller;
use App\Http\Requests\Location\UpdateLocationRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class LocationUpdateController extends Controller
{
    public function __invoke(UpdateLocationRequest $request, UpdateLocationUseCase $updateLocation, string $story, string $location): RedirectResponse
    {
        $updateLocation->execute($request->toInput($story, $location));

        Inertia::flash('toast', ['type' => 'success', 'message' => '舞台を保存しました']);

        return to_route('stories.locations.edit', ['story' => $story, 'location' => $location]);
    }
}
