<?php

namespace App\Http\Controllers\Motif;

use App\Application\Motif\ListMotifsInput;
use App\Application\Motif\ListMotifsUseCase;
use App\Application\Motif\MotifListItemOutput;
use App\Data\Motif\MotifData;
use App\Data\Motif\MotifIndexPageData;
use App\Data\Motif\MotifStoryData;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MotifIndexController extends Controller
{
    public function __invoke(Request $request, ListMotifsUseCase $listMotifs, string $story): Response
    {
        $output = $listMotifs->execute(new ListMotifsInput(
            userId: (int) $request->user()?->getAuthIdentifier(),
            storyPublicId: $story,
        ));

        $page = new MotifIndexPageData(
            story: new MotifStoryData(
                publicId: $output->storyPublicId,
                title: $output->storyTitle,
            ),
            motifs: array_map(
                fn (MotifListItemOutput $motif): MotifData => new MotifData(
                    publicId: $motif->publicId,
                    name: $motif->name,
                    description: $motif->description,
                ),
                $output->motifs,
            ),
        );

        return Inertia::render('Motif/Index', $page->toArray());
    }
}
