<?php

namespace App\Providers;

use App\Application\Character\CharacterListQueryService;
use App\Application\Character\CreateCharacterInteractor;
use App\Application\Character\CreateCharacterUseCase;
use App\Application\Character\ListCharactersInteractor;
use App\Application\Character\ListCharactersUseCase;
use App\Application\Character\ShowCharacterInteractor;
use App\Application\Character\ShowCharacterUseCase;
use App\Application\Character\UpdateCharacterInteractor;
use App\Application\Character\UpdateCharacterUseCase;
use App\Application\Era\SaveEraInteractor;
use App\Application\Era\SaveEraUseCase;
use App\Application\Era\ShowEraInteractor;
use App\Application\Era\ShowEraUseCase;
use App\Application\Location\CreateLocationInteractor;
use App\Application\Location\CreateLocationUseCase;
use App\Application\Location\ListLocationsInteractor;
use App\Application\Location\ListLocationsUseCase;
use App\Application\Location\LocationListQueryService;
use App\Application\Location\ShowLocationInteractor;
use App\Application\Location\ShowLocationUseCase;
use App\Application\Location\UpdateLocationInteractor;
use App\Application\Location\UpdateLocationUseCase;
use App\Application\Motif\CreateMotifInteractor;
use App\Application\Motif\CreateMotifUseCase;
use App\Application\Motif\DeleteMotifInteractor;
use App\Application\Motif\DeleteMotifUseCase;
use App\Application\Motif\ListMotifsInteractor;
use App\Application\Motif\ListMotifsUseCase;
use App\Application\Motif\MotifListQueryService;
use App\Application\Motif\UpdateMotifInteractor;
use App\Application\Motif\UpdateMotifUseCase;
use App\Application\Reference\CreateReferenceInteractor;
use App\Application\Reference\CreateReferenceUseCase;
use App\Application\Reference\DeleteReferenceInteractor;
use App\Application\Reference\DeleteReferenceUseCase;
use App\Application\Reference\ListReferencesInteractor;
use App\Application\Reference\ListReferencesUseCase;
use App\Application\Reference\ReferenceListQueryService;
use App\Application\Reference\UpdateReferenceInteractor;
use App\Application\Reference\UpdateReferenceUseCase;
use App\Application\RelationshipMap\DeletePresenceChangeInteractor;
use App\Application\RelationshipMap\DeletePresenceChangeUseCase;
use App\Application\RelationshipMap\DeleteRelationshipChangeInteractor;
use App\Application\RelationshipMap\DeleteRelationshipChangeUseCase;
use App\Application\RelationshipMap\RecordPresenceChangesInteractor;
use App\Application\RelationshipMap\RecordPresenceChangesUseCase;
use App\Application\RelationshipMap\RecordRelationshipChangeInteractor;
use App\Application\RelationshipMap\RecordRelationshipChangeUseCase;
use App\Application\RelationshipMap\ShowRelationshipMapInteractor;
use App\Application\RelationshipMap\ShowRelationshipMapUseCase;
use App\Application\Shared\TransactionExecutor;
use App\Application\Story\CreateStoryInteractor;
use App\Application\Story\CreateStoryUseCase;
use App\Application\Story\ListStoriesInteractor;
use App\Application\Story\ListStoriesUseCase;
use App\Application\Story\ShowStoryInteractor;
use App\Application\Story\ShowStoryUseCase;
use App\Application\Story\StoryListQueryService;
use App\Application\Story\UpdateStoryInteractor;
use App\Application\Story\UpdateStoryUseCase;
use App\Application\Structure\CreateLineInteractor;
use App\Application\Structure\CreateLineUseCase;
use App\Application\Structure\CreateSceneInteractor;
use App\Application\Structure\CreateSceneUseCase;
use App\Application\Structure\CreateSequenceInteractor;
use App\Application\Structure\CreateSequenceUseCase;
use App\Application\Structure\DeleteLineInteractor;
use App\Application\Structure\DeleteLineUseCase;
use App\Application\Structure\DeleteSceneInteractor;
use App\Application\Structure\DeleteSceneUseCase;
use App\Application\Structure\DeleteSequenceInteractor;
use App\Application\Structure\DeleteSequenceUseCase;
use App\Application\Structure\MoveLineInteractor;
use App\Application\Structure\MoveLineUseCase;
use App\Application\Structure\MoveSceneInteractor;
use App\Application\Structure\MoveSceneUseCase;
use App\Application\Structure\MoveSequenceInteractor;
use App\Application\Structure\MoveSequenceUseCase;
use App\Application\Structure\ShowStructureInteractor;
use App\Application\Structure\ShowStructureUseCase;
use App\Application\Structure\StructureQueryService;
use App\Application\Structure\UpdateLineInteractor;
use App\Application\Structure\UpdateLineUseCase;
use App\Application\Structure\UpdateSceneInteractor;
use App\Application\Structure\UpdateSceneUseCase;
use App\Application\Structure\UpdateSequenceInteractor;
use App\Application\Structure\UpdateSequenceUseCase;
use App\Application\Term\CreateTermInteractor;
use App\Application\Term\CreateTermUseCase;
use App\Application\Term\DeleteTermInteractor;
use App\Application\Term\DeleteTermUseCase;
use App\Application\Term\ListTermsInteractor;
use App\Application\Term\ListTermsUseCase;
use App\Application\Term\TermListQueryService;
use App\Application\Term\UpdateTermInteractor;
use App\Application\Term\UpdateTermUseCase;
use App\Application\Theme\SaveThemeInteractor;
use App\Application\Theme\SaveThemeUseCase;
use App\Application\Theme\ShowThemeInteractor;
use App\Application\Theme\ShowThemeUseCase;
use App\Domain\Character\CharacterPublicIdGenerator;
use App\Domain\Character\CharacterRepository;
use App\Domain\Era\EraRepository;
use App\Domain\Location\LocationPublicIdGenerator;
use App\Domain\Location\LocationRepository;
use App\Domain\Motif\MotifPublicIdGenerator;
use App\Domain\Motif\MotifRepository;
use App\Domain\Reference\ReferencePublicIdGenerator;
use App\Domain\Reference\ReferenceRepository;
use App\Domain\RelationshipMap\PresenceChangePublicIdGenerator;
use App\Domain\RelationshipMap\PresenceChangeRepository;
use App\Domain\RelationshipMap\RelationshipChangePublicIdGenerator;
use App\Domain\RelationshipMap\RelationshipChangeRepository;
use App\Domain\RelationshipMap\TimelineRepository;
use App\Domain\Story\StoryPublicIdGenerator;
use App\Domain\Story\StoryRepository;
use App\Domain\Structure\StructureRepository;
use App\Domain\Structure\StructureUnitPublicIdGenerator;
use App\Domain\Term\TermPublicIdGenerator;
use App\Domain\Term\TermRepository;
use App\Domain\Theme\ThemeRepository;
use App\Infrastructure\Character\EloquentCharacterListQueryService;
use App\Infrastructure\Character\EloquentCharacterRepository;
use App\Infrastructure\Character\RandomCharacterPublicIdGenerator;
use App\Infrastructure\Era\EloquentEraRepository;
use App\Infrastructure\Location\EloquentLocationListQueryService;
use App\Infrastructure\Location\EloquentLocationRepository;
use App\Infrastructure\Location\RandomLocationPublicIdGenerator;
use App\Infrastructure\Motif\EloquentMotifListQueryService;
use App\Infrastructure\Motif\EloquentMotifRepository;
use App\Infrastructure\Motif\RandomMotifPublicIdGenerator;
use App\Infrastructure\Reference\EloquentReferenceListQueryService;
use App\Infrastructure\Reference\EloquentReferenceRepository;
use App\Infrastructure\Reference\RandomReferencePublicIdGenerator;
use App\Infrastructure\RelationshipMap\EloquentPresenceChangeRepository;
use App\Infrastructure\RelationshipMap\EloquentRelationshipChangeRepository;
use App\Infrastructure\RelationshipMap\EloquentTimelineRepository;
use App\Infrastructure\RelationshipMap\RandomPresenceChangePublicIdGenerator;
use App\Infrastructure\RelationshipMap\RandomRelationshipChangePublicIdGenerator;
use App\Infrastructure\Shared\LaravelTransactionExecutor;
use App\Infrastructure\Story\EloquentStoryListQueryService;
use App\Infrastructure\Story\EloquentStoryRepository;
use App\Infrastructure\Story\RandomStoryPublicIdGenerator;
use App\Infrastructure\Structure\EloquentStructureQueryService;
use App\Infrastructure\Structure\EloquentStructureRepository;
use App\Infrastructure\Structure\RandomStructureUnitPublicIdGenerator;
use App\Infrastructure\Term\EloquentTermListQueryService;
use App\Infrastructure\Term\EloquentTermRepository;
use App\Infrastructure\Term\RandomTermPublicIdGenerator;
use App\Infrastructure\Theme\EloquentThemeRepository;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Date;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * @var array<class-string, class-string>
     */
    public array $bindings = [
        TransactionExecutor::class => LaravelTransactionExecutor::class,
        ListStoriesUseCase::class => ListStoriesInteractor::class,
        StoryListQueryService::class => EloquentStoryListQueryService::class,
        CreateStoryUseCase::class => CreateStoryInteractor::class,
        ShowStoryUseCase::class => ShowStoryInteractor::class,
        UpdateStoryUseCase::class => UpdateStoryInteractor::class,
        StoryRepository::class => EloquentStoryRepository::class,
        StoryPublicIdGenerator::class => RandomStoryPublicIdGenerator::class,
        ShowThemeUseCase::class => ShowThemeInteractor::class,
        SaveThemeUseCase::class => SaveThemeInteractor::class,
        ThemeRepository::class => EloquentThemeRepository::class,
        ShowEraUseCase::class => ShowEraInteractor::class,
        SaveEraUseCase::class => SaveEraInteractor::class,
        EraRepository::class => EloquentEraRepository::class,
        ListLocationsUseCase::class => ListLocationsInteractor::class,
        LocationListQueryService::class => EloquentLocationListQueryService::class,
        CreateLocationUseCase::class => CreateLocationInteractor::class,
        ShowLocationUseCase::class => ShowLocationInteractor::class,
        UpdateLocationUseCase::class => UpdateLocationInteractor::class,
        LocationRepository::class => EloquentLocationRepository::class,
        LocationPublicIdGenerator::class => RandomLocationPublicIdGenerator::class,
        ListMotifsUseCase::class => ListMotifsInteractor::class,
        MotifListQueryService::class => EloquentMotifListQueryService::class,
        CreateMotifUseCase::class => CreateMotifInteractor::class,
        UpdateMotifUseCase::class => UpdateMotifInteractor::class,
        DeleteMotifUseCase::class => DeleteMotifInteractor::class,
        MotifRepository::class => EloquentMotifRepository::class,
        MotifPublicIdGenerator::class => RandomMotifPublicIdGenerator::class,
        ListCharactersUseCase::class => ListCharactersInteractor::class,
        CharacterListQueryService::class => EloquentCharacterListQueryService::class,
        CreateCharacterUseCase::class => CreateCharacterInteractor::class,
        ShowCharacterUseCase::class => ShowCharacterInteractor::class,
        UpdateCharacterUseCase::class => UpdateCharacterInteractor::class,
        CharacterRepository::class => EloquentCharacterRepository::class,
        CharacterPublicIdGenerator::class => RandomCharacterPublicIdGenerator::class,
        ListTermsUseCase::class => ListTermsInteractor::class,
        TermListQueryService::class => EloquentTermListQueryService::class,
        CreateTermUseCase::class => CreateTermInteractor::class,
        UpdateTermUseCase::class => UpdateTermInteractor::class,
        DeleteTermUseCase::class => DeleteTermInteractor::class,
        TermRepository::class => EloquentTermRepository::class,
        TermPublicIdGenerator::class => RandomTermPublicIdGenerator::class,
        ListReferencesUseCase::class => ListReferencesInteractor::class,
        ReferenceListQueryService::class => EloquentReferenceListQueryService::class,
        CreateReferenceUseCase::class => CreateReferenceInteractor::class,
        UpdateReferenceUseCase::class => UpdateReferenceInteractor::class,
        DeleteReferenceUseCase::class => DeleteReferenceInteractor::class,
        ReferenceRepository::class => EloquentReferenceRepository::class,
        ReferencePublicIdGenerator::class => RandomReferencePublicIdGenerator::class,
        ShowStructureUseCase::class => ShowStructureInteractor::class,
        CreateLineUseCase::class => CreateLineInteractor::class,
        CreateSequenceUseCase::class => CreateSequenceInteractor::class,
        CreateSceneUseCase::class => CreateSceneInteractor::class,
        UpdateLineUseCase::class => UpdateLineInteractor::class,
        UpdateSequenceUseCase::class => UpdateSequenceInteractor::class,
        UpdateSceneUseCase::class => UpdateSceneInteractor::class,
        DeleteLineUseCase::class => DeleteLineInteractor::class,
        DeleteSequenceUseCase::class => DeleteSequenceInteractor::class,
        DeleteSceneUseCase::class => DeleteSceneInteractor::class,
        MoveLineUseCase::class => MoveLineInteractor::class,
        MoveSequenceUseCase::class => MoveSequenceInteractor::class,
        MoveSceneUseCase::class => MoveSceneInteractor::class,
        StructureQueryService::class => EloquentStructureQueryService::class,
        StructureRepository::class => EloquentStructureRepository::class,
        StructureUnitPublicIdGenerator::class => RandomStructureUnitPublicIdGenerator::class,
        ShowRelationshipMapUseCase::class => ShowRelationshipMapInteractor::class,
        RecordPresenceChangesUseCase::class => RecordPresenceChangesInteractor::class,
        DeletePresenceChangeUseCase::class => DeletePresenceChangeInteractor::class,
        PresenceChangeRepository::class => EloquentPresenceChangeRepository::class,
        PresenceChangePublicIdGenerator::class => RandomPresenceChangePublicIdGenerator::class,
        RecordRelationshipChangeUseCase::class => RecordRelationshipChangeInteractor::class,
        DeleteRelationshipChangeUseCase::class => DeleteRelationshipChangeInteractor::class,
        RelationshipChangeRepository::class => EloquentRelationshipChangeRepository::class,
        RelationshipChangePublicIdGenerator::class => RandomRelationshipChangePublicIdGenerator::class,
        TimelineRepository::class => EloquentTimelineRepository::class,
    ];

    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureDefaults();
    }

    /**
     * Configure default behaviors for production-ready applications.
     */
    protected function configureDefaults(): void
    {
        Date::use(CarbonImmutable::class);

        DB::prohibitDestructiveCommands(
            app()->isProduction(),
        );

        Password::defaults(fn (): ?Password => app()->isProduction()
            ? Password::min(12)
                ->mixedCase()
                ->letters()
                ->numbers()
                ->symbols()
                ->uncompromised()
            : null,
        );
    }
}
