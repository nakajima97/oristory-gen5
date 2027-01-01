import { Head } from '@inertiajs/react';
import { CharacterListPage } from '@/features/character/presentational/CharacterListPage';
import { storyNavItems } from '@/features/story/utils/story-nav-items';
import { index as storiesIndex } from '@/routes/stories';
import { create, show } from '@/routes/stories/characters';

export default function CharacterIndex({
    story,
    characters,
}: App.Data.Character.CharacterIndexPageData) {
    return (
        <>
            <Head title={`登場人物 - ${story.title}`} />
            <CharacterListPage
                storyTitle={story.title}
                storiesHref={storiesIndex.url()}
                navItems={storyNavItems(story.publicId, 'characters')}
                characters={characters}
                createHref={create.url(story.publicId)}
                characterHref={(publicId) =>
                    show.url({ story: story.publicId, character: publicId })
                }
            />
        </>
    );
}
