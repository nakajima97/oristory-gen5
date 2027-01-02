import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { useAddRelationship } from '@/features/relationshipMap/hooks/use-add-relationship';
import { useEditRelationship } from '@/features/relationshipMap/hooks/use-edit-relationship';
import { AddRelationshipDialog } from '@/features/relationshipMap/presentational/AddRelationshipDialog';
import { EditRelationshipDialog } from '@/features/relationshipMap/presentational/EditRelationshipDialog';
import { EnterCharactersDialog } from '@/features/relationshipMap/presentational/EnterCharactersDialog';
import { ExitCharacterDialog } from '@/features/relationshipMap/presentational/ExitCharacterDialog';
import { RelationshipMapPage } from '@/features/relationshipMap/presentational/RelationshipMapPage';
import { storyNavItems } from '@/features/story/utils/story-nav-items';
import { index } from '@/routes/stories';
import { create as createCharacter } from '@/routes/stories/characters';
import {
    destroy as destroyPresenceChange,
    store as storePresenceChanges,
} from '@/routes/stories/presence-changes';
import { destroy as destroyRelationshipChange } from '@/routes/stories/relationship-changes';
import { show as showRelationshipMap } from '@/routes/stories/relationship-map';
import { show as showStructure } from '@/routes/stories/structure';

type PresenceChangeForm = {
    position: string;
    type: App.Data.RelationshipMap.PresenceChangeTypeData;
    characters: string[];
};

export default function RelationshipMapShow({
    story,
    ...map
}: App.Data.RelationshipMap.RelationshipMapShowPageData) {
    const { selected, presentCharacters, absentCharacters, relationships } =
        map;
    const positionLabel = selected.summary ?? '物語の始まり';

    const [entering, setEntering] = useState(false);
    const [checkedPublicIds, setCheckedPublicIds] = useState<string[]>([]);
    const [exiting, setExiting] = useState(false);
    // 閉じるアニメーションの間も表示に使うので、閉じるときに null に戻さない
    const [exitingCharacter, setExitingCharacter] =
        useState<App.Data.RelationshipMap.PresentCharacterData | null>(null);
    const recordForm = useForm<PresenceChangeForm>({
        position: selected.position,
        type: 'entrance',
        characters: [],
    });
    const deleteForm = useForm({});
    const { openAddDialog, addDialogProps } = useAddRelationship({
        storyPublicId: story.publicId,
        position: selected.position,
        relationships,
    });
    const { openEditDialog, editDialogProps } = useEditRelationship({
        storyPublicId: story.publicId,
        position: selected.position,
        presentCharacters,
    });

    const record = (
        type: PresenceChangeForm['type'],
        characters: string[],
        onSuccess: () => void,
    ) => {
        recordForm.transform(() => ({
            position: selected.position,
            type,
            characters,
        }));
        recordForm.post(storePresenceChanges.url(story.publicId), {
            preserveScroll: true,
            onSuccess,
        });
    };

    const handleOpenEnter = () => {
        setCheckedPublicIds([]);
        setEntering(true);
    };

    const handleCheckedChange = (publicId: string, checked: boolean) =>
        setCheckedPublicIds((current) =>
            checked
                ? [...current, publicId]
                : current.filter((checkedId) => checkedId !== publicId),
        );

    const handleEnter = () =>
        record('entrance', checkedPublicIds, () => setEntering(false));

    const handleSelectCharacter = (publicId: string) => {
        const character = presentCharacters.find(
            (present) => present.publicId === publicId,
        );

        if (character) {
            setExitingCharacter(character);
            setExiting(true);
        }
    };

    const handleExit = () => {
        if (exitingCharacter) {
            record('exit', [exitingCharacter.publicId], () =>
                setExiting(false),
            );
        }
    };

    const handleDeleteChange = (publicId: string) =>
        deleteForm.delete(
            destroyPresenceChange.url({
                story: story.publicId,
                presenceChange: publicId,
            }),
            { preserveScroll: true },
        );

    const handleDeleteRelationshipChange = (publicId: string) =>
        deleteForm.delete(
            destroyRelationshipChange.url({
                story: story.publicId,
                relationshipChange: publicId,
            }),
            { preserveScroll: true },
        );

    return (
        <>
            <Head title={`相関図 - ${story.title}`} />
            <RelationshipMapPage
                {...map}
                storyTitle={story.title}
                storiesHref={index.url()}
                structureHref={showStructure.url(story.publicId)}
                createCharacterHref={createCharacter.url(story.publicId)}
                navItems={storyNavItems(story.publicId, 'relationshipMap')}
                positionHref={(position) =>
                    showRelationshipMap.url(story.publicId, {
                        query: { position },
                    })
                }
                processing={deleteForm.processing}
                onEnter={handleOpenEnter}
                onSelectCharacter={handleSelectCharacter}
                onDeleteChange={handleDeleteChange}
                onAddRelationship={openAddDialog}
                onSelectRelationship={openEditDialog}
                onDeleteRelationshipChange={handleDeleteRelationshipChange}
            />
            <EnterCharactersDialog
                open={entering}
                positionLabel={positionLabel}
                characters={absentCharacters}
                checkedPublicIds={checkedPublicIds}
                onCheckedChange={handleCheckedChange}
                processing={recordForm.processing}
                onSubmit={handleEnter}
                onClose={() => setEntering(false)}
            />
            <ExitCharacterDialog
                open={exiting}
                characterName={exitingCharacter?.name ?? ''}
                positionLabel={positionLabel}
                processing={recordForm.processing}
                onConfirm={handleExit}
                onClose={() => setExiting(false)}
            />
            <AddRelationshipDialog
                {...addDialogProps}
                positionLabel={positionLabel}
                characters={presentCharacters}
            />
            <EditRelationshipDialog
                {...editDialogProps}
                positionLabel={positionLabel}
            />
        </>
    );
}
