import { Head, useForm } from '@inertiajs/react';
import { useLeaveConfirm } from '@/features/location/hooks/use-leave-confirm';
import { LeaveConfirmDialog } from '@/features/location/presentational/LeaveConfirmDialog';
import { LocationFormPage } from '@/features/location/presentational/LocationFormPage';
import { storyNavItems } from '@/features/story/utils/story-nav-items';
import { index, store } from '@/routes/stories/locations';

export default function LocationCreate({
    story,
}: App.Data.Location.LocationCreatePageData) {
    const form = useForm({ name: '', description: '' });
    const leaveConfirm = useLeaveConfirm(form.isDirty);

    return (
        <>
            <Head title={`舞台の登録 - ${story.title}`} />
            <LocationFormPage
                heading="舞台の登録"
                submitLabel="登録"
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
                onSubmit={() =>
                    form.post(store.url(story.publicId), {
                        preserveScroll: 'errors',
                    })
                }
            />
            <LeaveConfirmDialog {...leaveConfirm} />
        </>
    );
}
