<?php

namespace App\Http\Controllers\Location;

use App\Application\Location\CreateLocationUseCase;
use App\Http\Controllers\Controller;
use App\Http\Requests\Location\StoreLocationRequest;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;

class LocationStoreController extends Controller
{
    public function __invoke(StoreLocationRequest $request, CreateLocationUseCase $createLocation, string $story): RedirectResponse
    {
        $createLocation->execute($request->toInput($story));

        Inertia::flash('toast', ['type' => 'success', 'message' => '舞台を登録しました']);

        return to_route('stories.locations.index', ['story' => $story]);
    }
}
