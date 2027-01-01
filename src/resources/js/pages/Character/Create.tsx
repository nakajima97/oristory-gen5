import { Head, useForm } from '@inertiajs/react';
import { focusFirstField } from '@/features/character/browser/focus-first-field';
import { CharacterDetailPage } from '@/features/character/presentational/CharacterDetailPage';
import { characterFormValues } from '@/features/character/utils/character-form-values';
import { useLeaveConfirm } from '@/features/location/hooks/use-leave-confirm';
import { LeaveConfirmDialog } from '@/features/location/presentational/LeaveConfirmDialog';
import { storyNavItems } from '@/features/story/utils/story-nav-items';
import { index, store } from '@/routes/stories/characters';

export default function CharacterCreate({
    story,
}: App.Data.Character.CharacterCreatePageData) {
    const form = useForm(characterFormValues(null));
    const leaveConfirm = useLeaveConfirm(form.isDirty);

    const handleSubmit = () => {
        form.post(store.url(story.publicId), {
            preserveScroll: 'errors',
            onError: (errors) => focusFirstField(Object.keys(errors)),
        });
    };

    return (
        <>
            <Head title={`登場人物の追加 - ${story.title}`} />
            <CharacterDetailPage
                heading="登場人物の追加"
                submitLabel="追加"
                storyTitle={story.title}
                charactersHref={index.url(story.publicId)}
                navItems={storyNavItems(story.publicId, 'characters')}
                values={form.data}
                onValueChange={(field, value) => form.setData(field, value)}
                errors={form.errors}
                processing={form.processing}
                onSubmit={handleSubmit}
            />
            <LeaveConfirmDialog {...leaveConfirm} />
        </>
    );
}
