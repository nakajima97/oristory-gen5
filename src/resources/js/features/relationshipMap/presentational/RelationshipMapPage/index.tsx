import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { RelationshipFigure } from '@/features/relationshipMap/presentational/RelationshipFigure';
import {
    StoryNav,
    type StoryNavItem,
} from '@/features/story/presentational/StoryNav';
import { cn } from '@/lib/utils';

type PageData = App.Data.RelationshipMap.RelationshipMapShowPageData;
type LineData = App.Data.RelationshipMap.RelationshipMapLineData;
type SequenceData = App.Data.RelationshipMap.RelationshipMapSequenceData;
type PresenceChangeData = App.Data.RelationshipMap.PresenceChangeData;
type RelationshipChangeData = App.Data.RelationshipMap.RelationshipChangeData;

type Props = Omit<PageData, 'story'> & {
    storyTitle: string;
    storiesHref: string;
    structureHref: string;
    createCharacterHref: string;
    navItems: StoryNavItem[];
    /** 物語の始まりなら start、それ以外は単位の公開 ID を受け取る */
    positionHref: (position: string) => string;
    /** 記録を消している間は true */
    processing: boolean;
    onEnter: () => void;
    onSelectCharacter: (publicId: string) => void;
    onDeleteChange: (publicId: string) => void;
    onAddRelationship: () => void;
    onSelectRelationship: (
        relationship: App.Data.RelationshipMap.RelationshipData,
    ) => void;
    onDeleteRelationshipChange: (publicId: string) => void;
};

const startPosition = 'start';
const startLabel = '物語の始まり';

const textLinkClass =
    'rounded-sm underline underline-offset-4 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50';

type BandProps = Pick<PageData, 'lines'> & {
    startChangeCount: number;
    selectedPosition: string;
    positionHref: (position: string) => string;
};

type CellContext = Pick<BandProps, 'selectedPosition' | 'positionHref'>;

type PositionCellProps = CellContext & {
    position: string;
    label: string;
    changeCount: number;
    className?: string;
};

function PositionCell({
    position,
    label,
    changeCount,
    selectedPosition,
    positionHref,
    className,
}: PositionCellProps) {
    return (
        <Link
            href={positionHref(position)}
            preserveScroll
            preserveState
            aria-current={position === selectedPosition ? 'true' : undefined}
            className={cn(
                'block rounded-md border p-2 text-xs outline-none hover:border-ring focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:ring-inset aria-[current=true]:border-primary aria-[current=true]:bg-primary aria-[current=true]:text-primary-foreground',
                className,
            )}
        >
            <span className="sticky left-8 flex w-24 flex-col gap-0.5">
                <span className="line-clamp-2 wrap-anywhere">{label}</span>
                {changeCount > 0 && (
                    <span className="font-normal">変化{changeCount}件</span>
                )}
            </span>
        </Link>
    );
}

function countChanges(unit: {
    presenceChangeCount: number;
    relationshipChangeCount: number;
}) {
    return unit.presenceChangeCount + unit.relationshipChangeCount;
}

function SequenceColumn({
    sequence,
    ...context
}: CellContext & { sequence: SequenceData }) {
    return (
        <li className="row-span-2 grid grid-rows-subgrid">
            <PositionCell
                {...context}
                position={sequence.publicId}
                label={sequence.summary}
                changeCount={countChanges(sequence)}
                className="bg-secondary"
            />
            {sequence.scenes.length > 0 && (
                <ol
                    aria-label={`「${sequence.summary}」のシーン`}
                    className="grid grid-flow-col gap-1"
                >
                    {sequence.scenes.map((scene) => (
                        <li key={scene.publicId} className="grid">
                            <PositionCell
                                {...context}
                                position={scene.publicId}
                                label={scene.summary}
                                changeCount={countChanges(scene)}
                                className="bg-card"
                            />
                        </li>
                    ))}
                </ol>
            )}
        </li>
    );
}

function LineColumn({ line, ...context }: CellContext & { line: LineData }) {
    return (
        <li className="row-span-3 grid grid-rows-subgrid">
            <PositionCell
                {...context}
                position={line.publicId}
                label={line.summary}
                changeCount={countChanges(line)}
                className="bg-secondary font-medium"
            />
            {line.sequences.length > 0 && (
                <ol
                    aria-label={`「${line.summary}」のシークエンス`}
                    className="row-span-2 grid grid-flow-col grid-rows-subgrid gap-x-1"
                >
                    {line.sequences.map((sequence) => (
                        <SequenceColumn
                            key={sequence.publicId}
                            sequence={sequence}
                            {...context}
                        />
                    ))}
                </ol>
            )}
        </li>
    );
}

function LaneLabel({ children }: { children: string }) {
    return (
        <div
            aria-hidden
            className="sticky left-0 z-20 col-start-1 flex items-center justify-center bg-background px-1 text-xs text-muted-foreground [writing-mode:vertical-rl]"
        >
            {children}
        </div>
    );
}

function PositionBand({ lines, startChangeCount, ...context }: BandProps) {
    return (
        <nav aria-label="構成の位置" className="overflow-x-auto pb-3">
            <div className="grid w-max grid-cols-[1.5rem_auto_auto] grid-rows-[repeat(3,auto)] gap-1">
                <LaneLabel>ライン</LaneLabel>
                <LaneLabel>シークエンス</LaneLabel>
                <LaneLabel>シーン</LaneLabel>
                <div className="col-start-2 row-span-3 row-start-1 grid">
                    <PositionCell
                        {...context}
                        position={startPosition}
                        label={startLabel}
                        changeCount={startChangeCount}
                        className="bg-card"
                    />
                </div>
                <ol
                    aria-label="ライン"
                    className="col-start-3 row-span-3 row-start-1 grid grid-flow-col grid-rows-subgrid gap-x-1"
                >
                    {lines.map((line) => (
                        <LineColumn
                            key={line.publicId}
                            line={line}
                            {...context}
                        />
                    ))}
                </ol>
            </div>
        </nav>
    );
}

const changeTexts = {
    entrance: {
        label: '登場',
        overridden: 'で退場するため、図には表れません',
    },
    exit: { label: '退場', overridden: 'で登場するため、図に残ります' },
};

type ChangeItemProps = Pick<Props, 'processing'> & {
    text: string;
    isEffective: boolean;
    /** 図に表れない理由など。なければ null */
    note: ReactNode;
    onDelete: () => void;
};

function ChangeItem({
    text,
    isEffective,
    note,
    processing,
    onDelete,
}: ChangeItemProps) {
    return (
        <li className="flex items-center justify-between gap-4 py-2">
            <div className="flex min-w-0 flex-col gap-0.5">
                <p className="text-sm wrap-anywhere">{text}</p>
                {!isEffective && (
                    <p className="text-xs text-muted-foreground">
                        今の順番では効いていません
                    </p>
                )}
                {note !== null && (
                    <p className="text-xs wrap-anywhere text-muted-foreground">
                        {note}
                    </p>
                )}
            </div>
            <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={processing}
                aria-label={`「${text}」の記録を消す`}
                onClick={onDelete}
            >
                記録を消す
            </Button>
        </li>
    );
}

type InnerUnitNoteProps = Pick<Props, 'positionHref'> & {
    unit: App.Data.RelationshipMap.RelationshipMapPositionData;
    /** 「中の『…』」の後に続ける文 */
    consequence: string;
};

function InnerUnitNote({
    unit,
    consequence,
    positionHref,
}: InnerUnitNoteProps) {
    return (
        <>
            中の「
            <Link
                href={positionHref(unit.position)}
                preserveScroll
                preserveState
                className={textLinkClass}
            >
                {unit.summary}
            </Link>
            」{consequence}
        </>
    );
}

type ItemProps<T> = Pick<Props, 'positionHref' | 'processing'> & {
    change: T;
    onDelete: (publicId: string) => void;
};

function PresenceChangeItem({
    change,
    positionHref,
    processing,
    onDelete,
}: ItemProps<PresenceChangeData>) {
    const { label, overridden } = changeTexts[change.type];

    return (
        <ChangeItem
            text={`${change.characterName}が${label}`}
            isEffective={change.isEffective}
            note={
                change.overriddenBy && (
                    <InnerUnitNote
                        unit={change.overriddenBy}
                        consequence={overridden}
                        positionHref={positionHref}
                    />
                )
            }
            processing={processing}
            onDelete={() => onDelete(change.publicId)}
        />
    );
}

function relationshipConsequence(label: string | null, last: string | null) {
    if (label === null) {
        return `で「${last}」が始まるため、この位置の終わりには残っています`;
    }

    return last === null
        ? 'で終わるため、図には表れません'
        : `で「${last}」に変わるため、図には表れません`;
}

function RelationshipChangeItem({
    change,
    positionHref,
    processing,
    onDelete,
}: ItemProps<RelationshipChangeData>) {
    const { label, overriddenBy, absentCharacterNames } = change;
    const direction = `${change.sourceName} → ${change.targetName}`;

    const note = () => {
        if (overriddenBy) {
            return (
                <InnerUnitNote
                    unit={overriddenBy.position}
                    consequence={relationshipConsequence(
                        label,
                        overriddenBy.label,
                    )}
                    positionHref={positionHref}
                />
            );
        }

        return absentCharacterNames.length > 0
            ? `${absentCharacterNames.join('と')}が登場していないため、図には表れません`
            : null;
    };

    return (
        <ChangeItem
            text={
                label === null
                    ? `${direction} の関係が終わる`
                    : `${direction}「${label}」`
            }
            isEffective={change.isEffective}
            note={note()}
            processing={processing}
            onDelete={() => onDelete(change.publicId)}
        />
    );
}

export function RelationshipMapPage({
    storyTitle,
    storiesHref,
    structureHref,
    createCharacterHref,
    navItems,
    lines,
    startPresenceChangeCount,
    startRelationshipChangeCount,
    selected,
    presentCharacters,
    absentCharacters,
    exitedCharacters,
    presenceChanges,
    relationships,
    hiddenRelationshipCount,
    endedRelationships,
    relationshipChanges,
    positionHref,
    processing,
    onEnter,
    onSelectCharacter,
    onDeleteChange,
    onAddRelationship,
    onSelectRelationship,
    onDeleteRelationshipChange,
}: Props) {
    const hasCharacters =
        presentCharacters.length > 0 || absentCharacters.length > 0;

    return (
        <div className="mx-auto flex min-h-svh w-full max-w-5xl flex-col gap-6 p-6 md:p-10">
            <Link
                href={storiesHref}
                className="inline-flex items-center gap-1 self-start rounded-sm text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
                <ArrowLeft aria-hidden className="size-4" />
                作品一覧に戻る
            </Link>
            <main className="grid grid-cols-1 gap-6 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-x-10 md:gap-y-2">
                <p className="text-sm wrap-anywhere text-muted-foreground md:col-start-2">
                    {storyTitle}
                </p>
                <div className="md:col-start-1 md:row-span-2 md:row-start-1">
                    <StoryNav items={navItems} />
                </div>
                <div className="flex min-w-0 flex-col gap-6 md:col-start-2">
                    <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
                        <h1 className="text-xl font-medium">相関図</h1>
                        <div className="flex flex-wrap gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                disabled={presentCharacters.length < 2}
                                onClick={onAddRelationship}
                            >
                                関係を追加
                            </Button>
                            <Button
                                type="button"
                                disabled={absentCharacters.length === 0}
                                onClick={onEnter}
                            >
                                人物を登場させる
                            </Button>
                        </div>
                    </div>
                    {lines.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            まだ構成がありません。
                            <Link
                                href={structureHref}
                                className={textLinkClass}
                            >
                                構成
                            </Link>
                            にラインを追加すると、その位置ごとに変化を記録できます。
                        </p>
                    ) : (
                        <PositionBand
                            lines={lines}
                            startChangeCount={
                                startPresenceChangeCount +
                                startRelationshipChangeCount
                            }
                            selectedPosition={selected.position}
                            positionHref={positionHref}
                        />
                    )}
                    <section
                        aria-labelledby="relationship-map-position"
                        className="flex flex-col gap-3"
                    >
                        <div className="flex flex-col gap-1">
                            <h2
                                id="relationship-map-position"
                                className="font-medium wrap-anywhere"
                            >
                                {selected.summary === null
                                    ? startLabel
                                    : `「${selected.summary}」の終わりの時点`}
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                ここで記録した変化は、次に変わるまで後ろの位置に引き継がれます
                            </p>
                        </div>
                        {presentCharacters.length > 0 ? (
                            <RelationshipFigure
                                characters={presentCharacters}
                                relationships={relationships}
                                onSelectCharacter={onSelectCharacter}
                                onSelectRelationship={onSelectRelationship}
                            />
                        ) : (
                            <div className="flex min-h-64 flex-col justify-center rounded-xl border bg-card p-6 text-center text-sm text-muted-foreground">
                                {hasCharacters ? (
                                    <p>この時点で登場している人物はいません</p>
                                ) : (
                                    <p>
                                        まだ登場人物がいません。先に
                                        <Link
                                            href={createCharacterHref}
                                            className={textLinkClass}
                                        >
                                            登場人物を追加
                                        </Link>
                                        してください。
                                    </p>
                                )}
                            </div>
                        )}
                        {relationships.some(
                            ({ changedHere }) => changedHere,
                        ) && (
                            <p className="text-sm text-muted-foreground">
                                太い線は、この位置で変わった関係です
                            </p>
                        )}
                        {exitedCharacters.length > 0 && (
                            <p className="text-sm wrap-anywhere text-muted-foreground">
                                この位置で退場:{' '}
                                {exitedCharacters
                                    .map(({ name }) => name)
                                    .join('、')}
                            </p>
                        )}
                        {endedRelationships.length > 0 && (
                            <p className="text-sm wrap-anywhere text-muted-foreground">
                                この位置で終わった関係:{' '}
                                {endedRelationships
                                    .map(
                                        ({ sourceName, targetName, label }) =>
                                            `${sourceName} → ${targetName}「${label}」`,
                                    )
                                    .join('、')}
                            </p>
                        )}
                        {hiddenRelationshipCount > 0 && (
                            <p className="text-sm text-muted-foreground">
                                登場していない人物の関係が
                                {hiddenRelationshipCount}
                                件あります。2人とも登場すると図に表れます
                            </p>
                        )}
                    </section>
                    <section
                        aria-labelledby="relationship-map-changes"
                        className="flex flex-col gap-1"
                    >
                        <h2
                            id="relationship-map-changes"
                            className="font-medium"
                        >
                            この位置に記録した変化
                        </h2>
                        {presenceChanges.length + relationshipChanges.length ===
                        0 ? (
                            <p className="text-sm text-muted-foreground">
                                変化はありません
                            </p>
                        ) : (
                            <ul
                                aria-labelledby="relationship-map-changes"
                                className="divide-y"
                            >
                                {presenceChanges.map((change) => (
                                    <PresenceChangeItem
                                        key={change.publicId}
                                        change={change}
                                        positionHref={positionHref}
                                        processing={processing}
                                        onDelete={onDeleteChange}
                                    />
                                ))}
                                {relationshipChanges.map((change) => (
                                    <RelationshipChangeItem
                                        key={change.publicId}
                                        change={change}
                                        positionHref={positionHref}
                                        processing={processing}
                                        onDelete={onDeleteRelationshipChange}
                                    />
                                ))}
                            </ul>
                        )}
                    </section>
                </div>
            </main>
        </div>
    );
}
