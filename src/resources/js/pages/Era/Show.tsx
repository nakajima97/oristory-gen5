import { Head, useForm } from '@inertiajs/react';
import { EraPage } from '@/features/era/presentational/EraPage';
import { storyNavItems } from '@/features/story/utils/story-nav-items';
import { index } from '@/routes/stories';
import { update } from '@/routes/stories/era';

export default function EraShow({ story, era }: App.Data.Era.EraShowPageData) {
    const form = useForm({
        description: era.description ?? '',
    });

    return (
        <>
            <Head title={`時代背景 - ${story.title}`} />
            <EraPage
                storyTitle={story.title}
                storiesHref={index.url()}
                navItems={storyNavItems(story.publicId, 'era')}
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
