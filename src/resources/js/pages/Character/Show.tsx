import { Head, useForm } from '@inertiajs/react';
import { focusFirstField } from '@/features/character/browser/focus-first-field';
import { CharacterDetailPage } from '@/features/character/presentational/CharacterDetailPage';
import { characterFormValues } from '@/features/character/utils/character-form-values';
import { useLeaveConfirm } from '@/features/location/hooks/use-leave-confirm';
import { LeaveConfirmDialog } from '@/features/location/presentational/LeaveConfirmDialog';
import { storyNavItems } from '@/features/story/utils/story-nav-items';
import { index, update } from '@/routes/stories/characters';

export default function CharacterShow({
    story,
    character,
}: App.Data.Character.CharacterShowPageData) {
    const form = useForm(characterFormValues(character));
    const leaveConfirm = useLeaveConfirm(form.isDirty);

    const handleSubmit = () => {
        const submitted = form.data;

        form.put(
            update.url({
                story: story.publicId,
                character: character.publicId,
            }),
            {
                preserveScroll: true,
                // useForm に任せると、送信中に打った入力まで保存済みとして扱われる
                onSuccess: () => form.setDefaults(submitted),
                onError: (errors) => focusFirstField(Object.keys(errors)),
            },
        );
    };

    return (
        <>
            <Head title={`登場人物の詳細 - ${story.title}`} />
            <CharacterDetailPage
                heading="登場人物の詳細"
                submitLabel="保存"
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
