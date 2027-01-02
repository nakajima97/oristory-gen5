import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { storyNavItems } from '@/features/story/utils/story-nav-items';
import { useMoveUnit } from '@/features/structure/hooks/use-move-unit';
import { StructureDeleteDialog } from '@/features/structure/presentational/StructureDeleteDialog';
import { StructureDiscardDialog } from '@/features/structure/presentational/StructureDiscardDialog';
import { StructurePage } from '@/features/structure/presentational/StructurePage';
import {
    StructureUnitFormDialog,
    type StructureUnitTarget,
} from '@/features/structure/presentational/StructureUnitFormDialog';
import {
    countLineChanges,
    countSequenceChanges,
} from '@/features/structure/utils/count-changes';
import {
    findLine,
    findScene,
    findSequence,
} from '@/features/structure/utils/find-structure-unit';
import { index } from '@/routes/stories';
import {
    destroy as destroyLine,
    store as storeLine,
    update as updateLine,
} from '@/routes/stories/lines';
import { store as storeSequence } from '@/routes/stories/lines/sequences';
import {
    destroy as destroyScene,
    update as updateScene,
} from '@/routes/stories/scenes';
import {
    destroy as destroySequence,
    update as updateSequence,
} from '@/routes/stories/sequences';
import { store as storeScene } from '@/routes/stories/sequences/scenes';

type FormValues = { summary: string; detail: string };

type Addition = {
    target: Extract<StructureUnitTarget, { action: 'add' }>;
    url: string;
};

type Edit = {
    target: Extract<StructureUnitTarget, { action: 'edit' }>;
    url: string;
    saved: FormValues;
    deletion: {
        url: string;
        sequenceCount: number;
        sceneCount: number;
        presenceChangeCount: number;
        relationshipChangeCount: number;
    };
};

const emptyFormData: FormValues = { summary: '', detail: '' };

function toFormData(unit: { summary: string; detail: string | null }) {
    return { summary: unit.summary, detail: unit.detail ?? '' };
}

export default function StructureShow({
    story,
    lines,
}: App.Data.Structure.StructureShowPageData) {
    const [formOpen, setFormOpen] = useState(false);
    const [confirmingDiscard, setConfirmingDiscard] = useState(false);
    const [confirmingDelete, setConfirmingDelete] = useState(false);
    // 閉じるアニメーションの間も表示に使うので、閉じるときに null に戻さない
    const [operation, setOperation] = useState<Addition | Edit | null>(null);
    const form = useForm(emptyFormData);
    const deleteForm = useForm({});
    const moveUnit = useMoveUnit(story.publicId);

    const edit = operation && 'saved' in operation ? operation : null;
    const initialData = edit?.saved ?? emptyFormData;

    const openForm = (nextOperation: Addition | Edit) => {
        form.setData(
            'saved' in nextOperation ? nextOperation.saved : emptyFormData,
        );
        form.clearErrors();
        setOperation(nextOperation);
        setFormOpen(true);
    };

    const closeAll = () => {
        setConfirmingDiscard(false);
        setConfirmingDelete(false);
        setFormOpen(false);
    };

    const handleAddLine = () =>
        openForm({
            target: { action: 'add', unit: 'line' },
            url: storeLine.url(story.publicId),
        });

    const handleAddSequence = (linePublicId: string) => {
        const line = findLine(lines, linePublicId);

        if (line) {
            openForm({
                target: {
                    action: 'add',
                    unit: 'sequence',
                    lineSummary: line.summary,
                },
                url: storeSequence.url({
                    story: story.publicId,
                    line: line.publicId,
                }),
            });
        }
    };

    const handleAddScene = (sequencePublicId: string) => {
        const found = findSequence(lines, sequencePublicId);

        if (found) {
            openForm({
                target: {
                    action: 'add',
                    unit: 'scene',
                    sequenceSummary: found.sequence.summary,
                },
                url: storeScene.url({
                    story: story.publicId,
                    sequence: found.sequence.publicId,
                }),
            });
        }
    };

    const handleSelectLine = (publicId: string) => {
        const line = findLine(lines, publicId);

        if (line) {
            const params = { story: story.publicId, line: line.publicId };

            openForm({
                target: { action: 'edit', unit: 'line' },
                url: updateLine.url(params),
                saved: toFormData(line),
                deletion: {
                    url: destroyLine.url(params),
                    sequenceCount: line.sequences.length,
                    sceneCount: line.sequences.flatMap(({ scenes }) => scenes)
                        .length,
                    ...countLineChanges(line),
                },
            });
        }
    };

    const handleSelectSequence = (publicId: string) => {
        const found = findSequence(lines, publicId);

        if (found) {
            const { line, sequence } = found;
            const params = {
                story: story.publicId,
                sequence: sequence.publicId,
            };

            openForm({
                target: {
                    action: 'edit',
                    unit: 'sequence',
                    lineSummary: line.summary,
                },
                url: updateSequence.url(params),
                saved: toFormData(sequence),
                deletion: {
                    url: destroySequence.url(params),
                    sequenceCount: 0,
                    sceneCount: sequence.scenes.length,
                    ...countSequenceChanges(sequence),
                },
            });
        }
    };

    const handleSelectScene = (publicId: string) => {
        const found = findScene(lines, publicId);

        if (found) {
            const { line, sequence, scene } = found;
            const params = { story: story.publicId, scene: scene.publicId };

            openForm({
                target: {
                    action: 'edit',
                    unit: 'scene',
                    lineSummary: line.summary,
                    sequenceSummary: sequence.summary,
                },
                url: updateScene.url(params),
                saved: toFormData(scene),
                deletion: {
                    url: destroyScene.url(params),
                    sequenceCount: 0,
                    sceneCount: 0,
                    presenceChangeCount: scene.presenceChangeCount,
                    relationshipChangeCount: scene.relationshipChangeCount,
                },
            });
        }
    };

    const handleClose = () => {
        const hasUnsavedInput =
            form.data.summary !== initialData.summary ||
            form.data.detail !== initialData.detail;

        if (hasUnsavedInput) {
            setConfirmingDiscard(true);
        } else {
            closeAll();
        }
    };

    const handleSubmit = () => {
        if (operation) {
            form.submit(edit ? 'put' : 'post', operation.url, {
                preserveScroll: true,
                onSuccess: closeAll,
            });
        }
    };

    const handleDelete = () => {
        if (edit) {
            deleteForm.delete(edit.deletion.url, {
                preserveScroll: true,
                onSuccess: closeAll,
            });
        }
    };

    return (
        <>
            <Head title={`構成 - ${story.title}`} />
            <StructurePage
                storyTitle={story.title}
                storiesHref={index.url()}
                navItems={storyNavItems(story.publicId, 'structure')}
                lines={lines}
                onAddLine={handleAddLine}
                onAddSequence={handleAddSequence}
                onAddScene={handleAddScene}
                onSelectLine={handleSelectLine}
                onSelectSequence={handleSelectSequence}
                onSelectScene={handleSelectScene}
                {...moveUnit}
            />
            <StructureUnitFormDialog
                open={formOpen}
                target={operation?.target ?? { action: 'add', unit: 'line' }}
                summary={form.data.summary}
                onSummaryChange={(summary) => form.setData('summary', summary)}
                detail={form.data.detail}
                onDetailChange={(detail) => form.setData('detail', detail)}
                errors={form.errors}
                processing={form.processing}
                onSubmit={handleSubmit}
                onClose={handleClose}
                onDelete={edit ? () => setConfirmingDelete(true) : undefined}
            />
            <StructureDiscardDialog
                open={confirmingDiscard}
                onStay={() => setConfirmingDiscard(false)}
                onDiscard={closeAll}
            />
            <StructureDeleteDialog
                open={confirmingDelete}
                unit={edit?.target.unit ?? 'line'}
                summary={edit?.saved.summary ?? ''}
                sequenceCount={edit?.deletion.sequenceCount ?? 0}
                sceneCount={edit?.deletion.sceneCount ?? 0}
                presenceChangeCount={edit?.deletion.presenceChangeCount ?? 0}
                relationshipChangeCount={
                    edit?.deletion.relationshipChangeCount ?? 0
                }
                processing={deleteForm.processing}
                onCancel={() => setConfirmingDelete(false)}
                onConfirm={handleDelete}
            />
        </>
    );
}
