import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import { store as storeRelationshipChange } from '@/routes/stories/relationship-changes';

type PageData = App.Data.RelationshipMap.RelationshipMapShowPageData;

type Params = {
    storyPublicId: string;
    position: string;
    relationships: PageData['relationships'];
};

const emptyFormData = { source: '', target: '', label: '' };

export function useAddRelationship({
    storyPublicId,
    position,
    relationships,
}: Params) {
    const [open, setOpen] = useState(false);
    // 追加した関係が props に入ってからモーダルが閉じるまでの間に「すでにあります」と出ないよう、開いたときの関係と比べる
    const [existingRelationships, setExistingRelationships] =
        useState(relationships);
    const form = useForm(emptyFormData);
    const { source, target, label } = form.data;

    const handleOpen = () => {
        form.setData(emptyFormData);
        form.clearErrors();
        setExistingRelationships(relationships);
        setOpen(true);
    };

    const handleSourceChange = (publicId: string) =>
        form.setData((current) => ({
            ...current,
            source: publicId,
            target: current.target === publicId ? '' : current.target,
        }));

    const handleSubmit = () => {
        form.transform((data) => ({ position, type: 'set', ...data }));
        form.post(storeRelationshipChange.url(storyPublicId), {
            preserveScroll: true,
            onSuccess: () => setOpen(false),
        });
    };

    return {
        openAddDialog: handleOpen,
        addDialogProps: {
            open,
            source,
            onSourceChange: handleSourceChange,
            target,
            onTargetChange: (publicId: string) =>
                form.setData('target', publicId),
            label,
            onLabelChange: (newLabel: string) =>
                form.setData('label', newLabel),
            currentLabel:
                existingRelationships.find(
                    ({ sourcePublicId, targetPublicId }) =>
                        sourcePublicId === source && targetPublicId === target,
                )?.label ?? null,
            errors: form.errors,
            processing: form.processing,
            onSubmit: handleSubmit,
            onClose: () => setOpen(false),
        },
    };
}
