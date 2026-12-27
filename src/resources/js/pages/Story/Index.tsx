import { Head, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { CreateStoryDialog } from '@/features/story/presentational/CreateStoryDialog';
import { StoryListPage } from '@/features/story/presentational/StoryListPage';
import { logout } from '@/routes';
import { show, store } from '@/routes/stories';

export default function StoryIndex({
    stories,
}: App.Data.Story.StoryIndexPageData) {
    const [creating, setCreating] = useState(false);
    const form = useForm({ title: '' });

    const handleCreateOpenChange = (open: boolean) => {
        if (!open) {
            form.reset();
            form.clearErrors();
        }

        setCreating(open);
    };

    const handleCreateSubmit = () => {
        form.post(store.url(), {
            onSuccess: () => handleCreateOpenChange(false),
        });
    };

    return (
        <>
            <Head title="作品一覧" />
            <StoryListPage
                stories={stories}
                storyHref={(publicId) => show.url(publicId)}
                onCreate={() => handleCreateOpenChange(true)}
                onLogout={() => router.post(logout.url())}
            />
            <CreateStoryDialog
                open={creating}
                onOpenChange={handleCreateOpenChange}
                title={form.data.title}
                onTitleChange={(title) => form.setData('title', title)}
                error={form.errors.title}
                processing={form.processing}
                onSubmit={handleCreateSubmit}
            />
        </>
    );
}
