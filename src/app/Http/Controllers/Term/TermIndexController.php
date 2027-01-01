<?php

namespace App\Http\Controllers\Term;

use App\Application\Term\ListTermsInput;
use App\Application\Term\ListTermsUseCase;
use App\Application\Term\TermListItemOutput;
use App\Data\Term\TermData;
use App\Data\Term\TermIndexPageData;
use App\Data\Term\TermStoryData;
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TermIndexController extends Controller
{
    public function __invoke(Request $request, ListTermsUseCase $listTerms, string $story): Response
    {
        $output = $listTerms->execute(new ListTermsInput(
            userId: (int) $request->user()?->getAuthIdentifier(),
            storyPublicId: $story,
        ));

        $page = new TermIndexPageData(
            story: new TermStoryData(
                publicId: $output->storyPublicId,
                title: $output->storyTitle,
            ),
            terms: array_map(
                fn (TermListItemOutput $term): TermData => new TermData(
                    publicId: $term->publicId,
                    name: $term->name,
                    reading: $term->reading,
                    description: $term->description,
                ),
                $output->terms,
            ),
        );

        return Inertia::render('Term/Index', $page->toArray());
    }
}
