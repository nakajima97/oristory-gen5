import { Head, useForm } from '@inertiajs/react';
import { storyNavItems } from '@/features/story/utils/story-nav-items';
import { ThemePage } from '@/features/theme/presentational/ThemePage';
import { index } from '@/routes/stories';
import { update } from '@/routes/stories/theme';

export default function ThemeShow({
    story,
    theme,
}: App.Data.Theme.ThemeShowPageData) {
    const form = useForm({
        summary: theme.summary ?? '',
        description: theme.description ?? '',
    });

    return (
        <>
            <Head title={`テーマ - ${story.title}`} />
            <ThemePage
                storyTitle={story.title}
                storiesHref={index.url()}
                navItems={storyNavItems(story.publicId, 'theme')}
                summary={form.data.summary}
                onSummaryChange={(summary) => form.setData('summary', summary)}
                description={form.data.description}
                onDescriptionChange={(description) =>
                    form.setData('description', description)
                }
                errors={form.errors}
                processing={form.processing}
                onSubmit={() =>
                    form.put(update.url(story.publicId), {
                        preserveScroll: true,
                    })
                }
            />
        </>
    );
}
