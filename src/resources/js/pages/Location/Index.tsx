import { Head } from '@inertiajs/react';
import { LocationListPage } from '@/features/location/presentational/LocationListPage';
import { storyNavItems } from '@/features/story/utils/story-nav-items';
import { index as storiesIndex } from '@/routes/stories';
import { create, edit } from '@/routes/stories/locations';

export default function LocationIndex({
    story,
    locations,
}: App.Data.Location.LocationIndexPageData) {
    return (
        <>
            <Head title={`舞台 - ${story.title}`} />
            <LocationListPage
                storyTitle={story.title}
                storiesHref={storiesIndex.url()}
                navItems={storyNavItems(story.publicId, 'locations')}
                locations={locations}
                createHref={create.url(story.publicId)}
                editHref={(publicId) =>
                    edit.url({ story: story.publicId, location: publicId })
                }
            />
        </>
    );
}
