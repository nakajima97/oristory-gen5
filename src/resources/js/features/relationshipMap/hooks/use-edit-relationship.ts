import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import { store as storeRelationshipChange } from '@/routes/stories/relationship-changes';

type PageData = App.Data.RelationshipMap.RelationshipMapShowPageData;
type RelationshipData = App.Data.RelationshipMap.RelationshipData;

type Params = {
    storyPublicId: string;
    position: string;
    presentCharacters: PageData['presentCharacters'];
};

export function useEditRelationship({
    storyPublicId,
    position,
    presentCharacters,
}: Params) {
    const [open, setOpen] = useState(false);
    // 閉じるアニメーションの間も表示に使うので、閉じるときに null に戻さない
    const [relationship, setRelationship] = useState<RelationshipData | null>(
        null,
    );
    const form = useForm({ label: '' });

    const nameOf = (publicId: string | undefined) =>
        presentCharacters.find((character) => character.publicId === publicId)
            ?.name ?? '';

    const handleOpen = (selected: RelationshipData) => {
        form.setData('label', selected.label);
        form.clearErrors();
        setRelationship(selected);
        setOpen(true);
    };

    const record = (
        change: { type: 'set'; label: string } | { type: 'end' },
    ) => {
        if (relationship) {
            form.transform(() => ({
                position,
                source: relationship.sourcePublicId,
                target: relationship.targetPublicId,
                ...change,
            }));
            form.post(storeRelationshipChange.url(storyPublicId), {
                preserveScroll: true,
                onSuccess: () => setOpen(false),
            });
        }
    };

    return {
        openEditDialog: handleOpen,
        editDialogProps: {
            open,
            sourceName: nameOf(relationship?.sourcePublicId),
            targetName: nameOf(relationship?.targetPublicId),
            currentLabel: relationship?.label ?? '',
            label: form.data.label,
            onLabelChange: (label: string) => form.setData('label', label),
            errors: form.errors,
            processing: form.processing,
            onSubmit: () => record({ type: 'set', label: form.data.label }),
            onEnd: () => record({ type: 'end' }),
            onClose: () => setOpen(false),
        },
    };
}
