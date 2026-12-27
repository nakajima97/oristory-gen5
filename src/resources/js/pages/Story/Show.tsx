import { Head } from '@inertiajs/react';
import { StoryDetailPage } from '@/features/story/presentational/StoryDetailPage';
import { storyNavItems } from '@/features/story/utils/story-nav-items';
import { index } from '@/routes/stories';

export default function StoryShow({ story }: App.Data.Story.StoryShowPageData) {
    return (
        <>
            <Head title={story.title} />
            <StoryDetailPage
                story={story}
                storiesHref={index.url()}
                navItems={storyNavItems(story.publicId, 'detail')}
            />
        </>
    );
}
