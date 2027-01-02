import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    StoryNav,
    type StoryNavItem,
} from '@/features/story/presentational/StoryNav';
import { cn } from '@/lib/utils';

type PageData = App.Data.RelationshipMap.RelationshipMapShowPageData;
type LineData = App.Data.RelationshipMap.RelationshipMapLineData;
type SequenceData = App.Data.RelationshipMap.RelationshipMapSequenceData;
type PresenceChangeData = App.Data.RelationshipMap.PresenceChangeData;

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
};

const startPosition = 'start';
const startLabel = '物語の始まり';

const textLinkClass =
    'rounded-sm underline underline-offset-4 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50';

type BandProps = Pick<PageData, 'lines' | 'startPresenceChangeCount'> & {
    selectedPosition: string;
    positionHref: (position: string) => string;
};

type CellContext = Pick<BandProps, 'selectedPosition' | 'positionHref'>;

type PositionCellProps = CellContext & {
    position: string;
    label: string;
    presenceChangeCount: number;
    className?: string;
};

function PositionCell({
    position,
    label,
    presenceChangeCount,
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
                {presenceChangeCount > 0 && (
                    <span className="font-normal">
                        変化{presenceChangeCount}件
                    </span>
                )}
            </span>
        </Link>
    );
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
                presenceChangeCount={sequence.presenceChangeCount}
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
                                presenceChangeCount={scene.presenceChangeCount}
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
                presenceChangeCount={line.presenceChangeCount}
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

function PositionBand({
    lines,
    startPresenceChangeCount,
    ...context
}: BandProps) {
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
                        presenceChangeCount={startPresenceChangeCount}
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

type FigureProps = Pick<PageData, 'presentCharacters'> &
    Pick<Props, 'onSelectCharacter'> & { emptyMessage: ReactNode };

function Figure({
    presentCharacters,
    onSelectCharacter,
    emptyMessage,
}: FigureProps) {
    return (
        <div className="flex min-h-64 flex-col justify-center rounded-xl border bg-card p-6">
            {presentCharacters.length === 0 ? (
                <div className="text-center text-sm text-muted-foreground">
                    {emptyMessage}
                </div>
            ) : (
                <ul
                    aria-label="登場している人物"
                    className="flex flex-wrap justify-center gap-x-6 gap-y-8"
                >
                    {presentCharacters.map((character) => (
                        <li
                            key={character.publicId}
                            className="relative max-w-full"
                        >
                            <button
                                type="button"
                                aria-haspopup="dialog"
                                onClick={() =>
                                    onSelectCharacter(character.publicId)
                                }
                                className={cn(
                                    'max-w-64 cursor-pointer rounded-lg border bg-background px-5 py-3 font-medium shadow-xs outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring',
                                    character.enteredHere && 'border-primary',
                                )}
                            >
                                <span className="line-clamp-2 wrap-anywhere">
                                    {character.name}
                                </span>
                            </button>
                            {character.enteredHere && (
                                <Badge className="pointer-events-none absolute -top-2.5 left-2">
                                    登場
                                </Badge>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

const changeTexts = {
    entrance: {
        label: '登場',
        overridden: 'で退場するため、図には表れません',
    },
    exit: { label: '退場', overridden: 'で登場するため、図に残ります' },
};

type ChangeItemProps = Pick<
    Props,
    'positionHref' | 'processing' | 'onDeleteChange'
> & { change: PresenceChangeData };

function ChangeItem({
    change,
    positionHref,
    processing,
    onDeleteChange,
}: ChangeItemProps) {
    const { label, overridden } = changeTexts[change.type];
    const text = `${change.characterName}が${label}`;

    return (
        <li className="flex items-center justify-between gap-4 py-2">
            <div className="flex min-w-0 flex-col gap-0.5">
                <p className="text-sm wrap-anywhere">{text}</p>
                {!change.isEffective && (
                    <p className="text-xs text-muted-foreground">
                        今の順番では効いていません
                    </p>
                )}
                {change.overriddenBy && (
                    <p className="text-xs wrap-anywhere text-muted-foreground">
                        中の「
                        <Link
                            href={positionHref(change.overriddenBy.position)}
                            preserveScroll
                            preserveState
                            className={textLinkClass}
                        >
                            {change.overriddenBy.summary}
                        </Link>
                        」{overridden}
                    </p>
                )}
            </div>
            <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={processing}
                aria-label={`「${text}」の記録を消す`}
                onClick={() => onDeleteChange(change.publicId)}
            >
                記録を消す
            </Button>
        </li>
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
    selected,
    presentCharacters,
    absentCharacters,
    exitedCharacters,
    presenceChanges,
    positionHref,
    processing,
    onEnter,
    onSelectCharacter,
    onDeleteChange,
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
                    <div className="flex items-center justify-between gap-4">
                        <h1 className="text-xl font-medium">相関図</h1>
                        <Button
                            type="button"
                            disabled={absentCharacters.length === 0}
                            onClick={onEnter}
                        >
                            人物を登場させる
                        </Button>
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
                            にラインを追加すると、その位置ごとに登場と退場を記録できます。
                        </p>
                    ) : (
                        <PositionBand
                            lines={lines}
                            startPresenceChangeCount={startPresenceChangeCount}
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
                                ここで記録した登場と退場は、次に変わるまで後ろの位置に引き継がれます
                            </p>
                        </div>
                        <Figure
                            presentCharacters={presentCharacters}
                            onSelectCharacter={onSelectCharacter}
                            emptyMessage={
                                hasCharacters ? (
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
                                )
                            }
                        />
                        {exitedCharacters.length > 0 && (
                            <p className="text-sm wrap-anywhere text-muted-foreground">
                                この位置で退場:{' '}
                                {exitedCharacters
                                    .map(({ name }) => name)
                                    .join('、')}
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
                        {presenceChanges.length === 0 ? (
                            <p className="text-sm text-muted-foreground">
                                変化はありません
                            </p>
                        ) : (
                            <ul
                                aria-labelledby="relationship-map-changes"
                                className="divide-y"
                            >
                                {presenceChanges.map((change) => (
                                    <ChangeItem
                                        key={change.publicId}
                                        change={change}
                                        positionHref={positionHref}
                                        processing={processing}
                                        onDeleteChange={onDeleteChange}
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
