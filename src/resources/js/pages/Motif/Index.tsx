import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { MotifDeleteDialog } from '@/features/motif/presentational/MotifDeleteDialog';
import { MotifDiscardDialog } from '@/features/motif/presentational/MotifDiscardDialog';
import { MotifFormDialog } from '@/features/motif/presentational/MotifFormDialog';
import { MotifListPage } from '@/features/motif/presentational/MotifListPage';
import { storyNavItems } from '@/features/story/utils/story-nav-items';
import { index } from '@/routes/stories';
import { destroy, store, update } from '@/routes/stories/motifs';

type Motif = App.Data.Motif.MotifData;

function toFormData(motif: Motif | null) {
    return {
        name: motif?.name ?? '',
        description: motif?.description ?? '',
    };
}

export default function MotifIndex({
    story,
    motifs,
}: App.Data.Motif.MotifIndexPageData) {
    const [formOpen, setFormOpen] = useState(false);
    // 閉じるアニメーションの間も表示に使うので、閉じるときに null に戻さない
    const [editingMotif, setEditingMotif] = useState<Motif | null>(null);
    const [confirmingDiscard, setConfirmingDiscard] = useState(false);
    const [confirmingDelete, setConfirmingDelete] = useState(false);
    const form = useForm(toFormData(null));
    const deleteForm = useForm({});

    const openForm = (motif: Motif | null) => {
        form.setData(toFormData(motif));
        form.clearErrors();
        setEditingMotif(motif);
        setFormOpen(true);
    };

    const closeAll = () => {
        setConfirmingDiscard(false);
        setConfirmingDelete(false);
        setFormOpen(false);
    };

    const handleSelect = (publicId: string) => {
        const motif = motifs.find((item) => item.publicId === publicId);

        if (motif) {
            openForm(motif);
        }
    };

    const handleClose = () => {
        const saved = toFormData(editingMotif);
        const hasUnsavedInput =
            form.data.name !== saved.name ||
            form.data.description !== saved.description;

        if (hasUnsavedInput) {
            setConfirmingDiscard(true);
        } else {
            closeAll();
        }
    };

    const handleSubmit = () => {
        const options = { preserveScroll: true, onSuccess: closeAll };

        if (editingMotif) {
            form.put(
                update.url({
                    story: story.publicId,
                    motif: editingMotif.publicId,
                }),
                options,
            );
        } else {
            form.post(store.url(story.publicId), options);
        }
    };

    const handleDelete = () => {
        if (!editingMotif) {
            return;
        }

        deleteForm.delete(
            destroy.url({
                story: story.publicId,
                motif: editingMotif.publicId,
            }),
            { preserveScroll: true, onSuccess: closeAll },
        );
    };

    return (
        <>
            <Head title={`モチーフ - ${story.title}`} />
            <MotifListPage
                storyTitle={story.title}
                storiesHref={index.url()}
                navItems={storyNavItems(story.publicId, 'motifs')}
                motifs={motifs}
                onAdd={() => openForm(null)}
                onSelect={handleSelect}
            />
            <MotifFormDialog
                open={formOpen}
                heading={editingMotif ? 'モチーフの詳細' : 'モチーフを追加'}
                submitLabel={editingMotif ? '保存' : '追加'}
                name={form.data.name}
                onNameChange={(name) => form.setData('name', name)}
                description={form.data.description}
                onDescriptionChange={(description) =>
                    form.setData('description', description)
                }
                errors={form.errors}
                processing={form.processing}
                onSubmit={handleSubmit}
                onClose={handleClose}
                onDelete={
                    editingMotif ? () => setConfirmingDelete(true) : undefined
                }
            />
            <MotifDiscardDialog
                open={confirmingDiscard}
                onStay={() => setConfirmingDiscard(false)}
                onDiscard={closeAll}
            />
            <MotifDeleteDialog
                open={confirmingDelete}
                motifName={editingMotif?.name ?? ''}
                processing={deleteForm.processing}
                onCancel={() => setConfirmingDelete(false)}
                onConfirm={handleDelete}
            />
        </>
    );
}
