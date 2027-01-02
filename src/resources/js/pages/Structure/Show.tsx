import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { storyNavItems } from '@/features/story/utils/story-nav-items';
import { StructureDiscardDialog } from '@/features/structure/presentational/StructureDiscardDialog';
import { StructurePage } from '@/features/structure/presentational/StructurePage';
import { StructureUnitDetailDialog } from '@/features/structure/presentational/StructureUnitDetailDialog';
import {
    StructureUnitFormDialog,
    type StructureUnitTarget,
} from '@/features/structure/presentational/StructureUnitFormDialog';
import {
    findLine,
    findScene,
    findSequence,
} from '@/features/structure/utils/find-structure-unit';
import { index } from '@/routes/stories';
import { store as storeLine } from '@/routes/stories/lines';
import { store as storeSequence } from '@/routes/stories/lines/sequences';
import { store as storeScene } from '@/routes/stories/sequences/scenes';

type Addition = { target: StructureUnitTarget; url: string };

type UnitDetail = {
    unit: StructureUnitTarget['unit'];
    ancestorSummaries: string[];
    summary: string;
    detail: string | null;
};

const emptyFormData = { summary: '', detail: '' };

export default function StructureShow({
    story,
    lines,
}: App.Data.Structure.StructureShowPageData) {
    const [formOpen, setFormOpen] = useState(false);
    const [confirmingDiscard, setConfirmingDiscard] = useState(false);
    const [detailOpen, setDetailOpen] = useState(false);
    // 閉じるアニメーションの間も表示に使うので、閉じるときに null に戻さない
    const [addition, setAddition] = useState<Addition | null>(null);
    const [unitDetail, setUnitDetail] = useState<UnitDetail | null>(null);
    const form = useForm(emptyFormData);

    const openForm = (nextAddition: Addition) => {
        form.setData(emptyFormData);
        form.clearErrors();
        setAddition(nextAddition);
        setFormOpen(true);
    };

    const closeForm = () => {
        setConfirmingDiscard(false);
        setFormOpen(false);
    };

    const openDetail = (nextUnitDetail: UnitDetail) => {
        setUnitDetail(nextUnitDetail);
        setDetailOpen(true);
    };

    const handleAddLine = () =>
        openForm({
            target: { unit: 'line' },
            url: storeLine.url(story.publicId),
        });

    const handleAddSequence = (linePublicId: string) => {
        const line = findLine(lines, linePublicId);

        if (line) {
            openForm({
                target: { unit: 'sequence', lineSummary: line.summary },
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
            openDetail({
                unit: 'line',
                ancestorSummaries: [],
                summary: line.summary,
                detail: line.detail,
            });
        }
    };

    const handleSelectSequence = (publicId: string) => {
        const found = findSequence(lines, publicId);

        if (found) {
            openDetail({
                unit: 'sequence',
                ancestorSummaries: [found.line.summary],
                summary: found.sequence.summary,
                detail: found.sequence.detail,
            });
        }
    };

    const handleSelectScene = (publicId: string) => {
        const found = findScene(lines, publicId);

        if (found) {
            openDetail({
                unit: 'scene',
                ancestorSummaries: [found.line.summary, found.sequence.summary],
                summary: found.scene.summary,
                detail: found.scene.detail,
            });
        }
    };

    const handleClose = () => {
        if (form.data.summary !== '' || form.data.detail !== '') {
            setConfirmingDiscard(true);
        } else {
            closeForm();
        }
    };

    const handleSubmit = () => {
        if (addition) {
            form.post(addition.url, {
                preserveScroll: true,
                onSuccess: closeForm,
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
            />
            <StructureUnitFormDialog
                open={formOpen}
                target={addition?.target ?? { unit: 'line' }}
                summary={form.data.summary}
                onSummaryChange={(summary) => form.setData('summary', summary)}
                detail={form.data.detail}
                onDetailChange={(detail) => form.setData('detail', detail)}
                errors={form.errors}
                processing={form.processing}
                onSubmit={handleSubmit}
                onClose={handleClose}
            />
            <StructureDiscardDialog
                open={confirmingDiscard}
                onStay={() => setConfirmingDiscard(false)}
                onDiscard={closeForm}
            />
            {unitDetail && (
                <StructureUnitDetailDialog
                    {...unitDetail}
                    open={detailOpen}
                    onClose={() => setDetailOpen(false)}
                />
            )}
        </>
    );
}
