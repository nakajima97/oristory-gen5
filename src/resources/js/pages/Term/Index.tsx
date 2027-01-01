import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { storyNavItems } from '@/features/story/utils/story-nav-items';
import { TermDeleteDialog } from '@/features/term/presentational/TermDeleteDialog';
import { TermDiscardDialog } from '@/features/term/presentational/TermDiscardDialog';
import { TermFormDialog } from '@/features/term/presentational/TermFormDialog';
import { TermListPage } from '@/features/term/presentational/TermListPage';
import { index } from '@/routes/stories';
import { destroy, store, update } from '@/routes/stories/terms';

type Term = App.Data.Term.TermData;

function toFormData(term: Term | null) {
    return {
        name: term?.name ?? '',
        reading: term?.reading ?? '',
        description: term?.description ?? '',
    };
}

export default function TermIndex({
    story,
    terms,
}: App.Data.Term.TermIndexPageData) {
    const [formOpen, setFormOpen] = useState(false);
    // 閉じるアニメーションの間も表示に使うので、閉じるときに null に戻さない
    const [editingTerm, setEditingTerm] = useState<Term | null>(null);
    const [confirmingDiscard, setConfirmingDiscard] = useState(false);
    const [confirmingDelete, setConfirmingDelete] = useState(false);
    const form = useForm(toFormData(null));
    const deleteForm = useForm({});

    const openForm = (term: Term | null) => {
        form.setData(toFormData(term));
        form.clearErrors();
        setEditingTerm(term);
        setFormOpen(true);
    };

    const closeAll = () => {
        setConfirmingDiscard(false);
        setConfirmingDelete(false);
        setFormOpen(false);
    };

    const handleSelect = (publicId: string) => {
        const term = terms.find((item) => item.publicId === publicId);

        if (term) {
            openForm(term);
        }
    };

    const handleClose = () => {
        const saved = toFormData(editingTerm);
        const hasUnsavedInput =
            form.data.name !== saved.name ||
            form.data.reading !== saved.reading ||
            form.data.description !== saved.description;

        if (hasUnsavedInput) {
            setConfirmingDiscard(true);
        } else {
            closeAll();
        }
    };

    const handleSubmit = () => {
        const options = { preserveScroll: true, onSuccess: closeAll };

        if (editingTerm) {
            form.put(
                update.url({
                    story: story.publicId,
                    term: editingTerm.publicId,
                }),
                options,
            );
        } else {
            form.post(store.url(story.publicId), options);
        }
    };

    const handleDelete = () => {
        if (!editingTerm) {
            return;
        }

        deleteForm.delete(
            destroy.url({
                story: story.publicId,
                term: editingTerm.publicId,
            }),
            { preserveScroll: true, onSuccess: closeAll },
        );
    };

    return (
        <>
            <Head title={`用語集 - ${story.title}`} />
            <TermListPage
                storyTitle={story.title}
                storiesHref={index.url()}
                navItems={storyNavItems(story.publicId, 'terms')}
                terms={terms}
                onAdd={() => openForm(null)}
                onSelect={handleSelect}
            />
            <TermFormDialog
                open={formOpen}
                heading={editingTerm ? '用語の詳細' : '用語を追加'}
                submitLabel={editingTerm ? '保存' : '追加'}
                name={form.data.name}
                onNameChange={(name) => form.setData('name', name)}
                reading={form.data.reading}
                onReadingChange={(reading) => form.setData('reading', reading)}
                description={form.data.description}
                onDescriptionChange={(description) =>
                    form.setData('description', description)
                }
                errors={form.errors}
                processing={form.processing}
                onSubmit={handleSubmit}
                onClose={handleClose}
                onDelete={
                    editingTerm ? () => setConfirmingDelete(true) : undefined
                }
            />
            <TermDiscardDialog
                open={confirmingDiscard}
                onStay={() => setConfirmingDiscard(false)}
                onDiscard={closeAll}
            />
            <TermDeleteDialog
                open={confirmingDelete}
                termName={editingTerm?.name ?? ''}
                processing={deleteForm.processing}
                onCancel={() => setConfirmingDelete(false)}
                onConfirm={handleDelete}
            />
        </>
    );
}
