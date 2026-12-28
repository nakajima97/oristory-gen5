import { Head, useForm } from '@inertiajs/react';
import { useLeaveConfirm } from '@/features/location/hooks/use-leave-confirm';
import { LeaveConfirmDialog } from '@/features/location/presentational/LeaveConfirmDialog';
import { LocationFormPage } from '@/features/location/presentational/LocationFormPage';
import { storyNavItems } from '@/features/story/utils/story-nav-items';
import { index, update } from '@/routes/stories/locations';

export default function LocationEdit({
    story,
    location,
}: App.Data.Location.LocationEditPageData) {
    const form = useForm({
        name: location.name,
        description: location.description ?? '',
    });
    const leaveConfirm = useLeaveConfirm(form.isDirty);

    const handleSubmit = () => {
        const submitted = form.data;

        form.put(
            update.url({ story: story.publicId, location: location.publicId }),
            {
                preserveScroll: true,
                // useForm に任せると、送信中に打った入力まで保存済みとして扱われる
                onSuccess: () => form.setDefaults(submitted),
            },
        );
    };

    return (
        <>
            <Head title={`舞台の編集 - ${story.title}`} />
            <LocationFormPage
                heading="舞台の編集"
                submitLabel="保存"
                storyTitle={story.title}
                locationsHref={index.url(story.publicId)}
                navItems={storyNavItems(story.publicId, 'locations')}
                name={form.data.name}
                onNameChange={(name) => form.setData('name', name)}
                description={form.data.description}
                onDescriptionChange={(description) =>
                    form.setData('description', description)
                }
                errors={form.errors}
                processing={form.processing}
                onSubmit={handleSubmit}
            />
            <LeaveConfirmDialog {...leaveConfirm} />
        </>
    );
}
