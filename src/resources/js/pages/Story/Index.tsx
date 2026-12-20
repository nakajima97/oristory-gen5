import { Head, router } from '@inertiajs/react';
import { StoryListPage } from '@/features/story/presentational/StoryListPage';
import { logout } from '@/routes';

export default function StoryIndex({
    stories,
}: App.Data.Story.StoryIndexPageData) {
    return (
        <>
            <Head title="作品一覧" />
            <StoryListPage
                stories={stories}
                onLogout={() => router.post(logout.url())}
            />
        </>
    );
}
