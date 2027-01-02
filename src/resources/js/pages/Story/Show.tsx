import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { EditStoryTitleDialog } from '@/features/story/presentational/EditStoryTitleDialog';
import { StoryDetailPage } from '@/features/story/presentational/StoryDetailPage';
import { storyNavItems } from '@/features/story/utils/story-nav-items';
import { index, update } from '@/routes/stories';

export default function StoryShow({ story }: App.Data.Story.StoryShowPageData) {
    const [editingTitle, setEditingTitle] = useState(false);
    const form = useForm({ title: story.title });

    const openTitleEditor = () => {
        form.setData('title', story.title);
        form.clearErrors();
        setEditingTitle(true);
    };

    const closeTitleEditor = () => setEditingTitle(false);

    const handleTitleSubmit = () => {
        form.put(update.url(story.publicId), {
            preserveScroll: true,
            onSuccess: closeTitleEditor,
        });
    };

    return (
        <>
            <Head title={story.title} />
            <StoryDetailPage
                story={story}
                storiesHref={index.url()}
                navItems={storyNavItems(story.publicId, 'detail')}
                onEditTitle={openTitleEditor}
            />
            <EditStoryTitleDialog
                open={editingTitle}
                title={form.data.title}
                onTitleChange={(title) => form.setData('title', title)}
                error={form.errors.title}
                processing={form.processing}
                onSubmit={handleTitleSubmit}
                onClose={closeTitleEditor}
            />
        </>
    );
}
