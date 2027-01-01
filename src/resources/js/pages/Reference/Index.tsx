import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { ReferenceDeleteDialog } from '@/features/reference/presentational/ReferenceDeleteDialog';
import { ReferenceDiscardDialog } from '@/features/reference/presentational/ReferenceDiscardDialog';
import { ReferenceFormDialog } from '@/features/reference/presentational/ReferenceFormDialog';
import { ReferenceListPage } from '@/features/reference/presentational/ReferenceListPage';
import { splitSource } from '@/features/reference/utils/split-source';
import { storyNavItems } from '@/features/story/utils/story-nav-items';
import { index } from '@/routes/stories';
import { destroy, store, update } from '@/routes/stories/references';

type Reference = App.Data.Reference.ReferenceData;

function toFormData(reference: Reference | null) {
    return {
        title: reference?.title ?? '',
        author: reference?.author ?? '',
        source: reference?.source ?? '',
        memo: reference?.memo ?? '',
    };
}

export default function ReferenceIndex({
    story,
    references,
}: App.Data.Reference.ReferenceIndexPageData) {
    const [formOpen, setFormOpen] = useState(false);
    // 閉じるアニメーションの間も表示に使うので、閉じるときに null に戻さない
    const [editingReference, setEditingReference] = useState<Reference | null>(
        null,
    );
    const [confirmingDiscard, setConfirmingDiscard] = useState(false);
    const [confirmingDelete, setConfirmingDelete] = useState(false);
    const form = useForm(toFormData(null));
    const deleteForm = useForm({});

    const openForm = (reference: Reference | null) => {
        form.setData(toFormData(reference));
        form.clearErrors();
        setEditingReference(reference);
        setFormOpen(true);
    };

    const closeAll = () => {
        setConfirmingDiscard(false);
        setConfirmingDelete(false);
        setFormOpen(false);
    };

    const handleSelect = (publicId: string) => {
        const reference = references.find((item) => item.publicId === publicId);

        if (reference) {
            openForm(reference);
        }
    };

    const handleClose = () => {
        const saved = toFormData(editingReference);
        const hasUnsavedInput =
            form.data.title !== saved.title ||
            form.data.author !== saved.author ||
            form.data.source !== saved.source ||
            form.data.memo !== saved.memo;

        if (hasUnsavedInput) {
            setConfirmingDiscard(true);
        } else {
            closeAll();
        }
    };

    const handleSubmit = () => {
        const options = { preserveScroll: true, onSuccess: closeAll };

        if (editingReference) {
            form.put(
                update.url({
                    story: story.publicId,
                    reference: editingReference.publicId,
                }),
                options,
            );
        } else {
            form.post(store.url(story.publicId), options);
        }
    };

    const handleDelete = () => {
        if (!editingReference) {
            return;
        }

        deleteForm.delete(
            destroy.url({
                story: story.publicId,
                reference: editingReference.publicId,
            }),
            { preserveScroll: true, onSuccess: closeAll },
        );
    };

    return (
        <>
            <Head title={`参考文献 - ${story.title}`} />
            <ReferenceListPage
                storyTitle={story.title}
                storiesHref={index.url()}
                navItems={storyNavItems(story.publicId, 'references')}
                references={references.map(({ source, ...reference }) => ({
                    ...reference,
                    sourceParts: splitSource(source),
                }))}
                onAdd={() => openForm(null)}
                onSelect={handleSelect}
            />
            <ReferenceFormDialog
                open={formOpen}
                heading={editingReference ? '参考文献の詳細' : '参考文献を追加'}
                submitLabel={editingReference ? '保存' : '追加'}
                title={form.data.title}
                onTitleChange={(title) => form.setData('title', title)}
                author={form.data.author}
                onAuthorChange={(author) => form.setData('author', author)}
                source={form.data.source}
                onSourceChange={(source) => form.setData('source', source)}
                memo={form.data.memo}
                onMemoChange={(memo) => form.setData('memo', memo)}
                errors={form.errors}
                processing={form.processing}
                onSubmit={handleSubmit}
                onClose={handleClose}
                onDelete={
                    editingReference
                        ? () => setConfirmingDelete(true)
                        : undefined
                }
            />
            <ReferenceDiscardDialog
                open={confirmingDiscard}
                onStay={() => setConfirmingDiscard(false)}
                onDiscard={closeAll}
            />
            <ReferenceDeleteDialog
                open={confirmingDelete}
                referenceTitle={editingReference?.title ?? ''}
                processing={deleteForm.processing}
                onCancel={() => setConfirmingDelete(false)}
                onConfirm={handleDelete}
            />
        </>
    );
}
