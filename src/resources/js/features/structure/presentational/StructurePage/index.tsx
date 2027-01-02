import { Link } from '@inertiajs/react';
import { ArrowLeft, MoveHorizontal, Plus } from 'lucide-react';
import { Fragment, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import {
    StoryNav,
    type StoryNavItem,
} from '@/features/story/presentational/StoryNav';
import { cn } from '@/lib/utils';

type Unit = 'line' | 'sequence' | 'scene';

export type MovingUnit = { unit: Unit; publicId: string };

export type MoveDestination = {
    /** 動かす先のライン・シークエンス。ラインを動かすときは null */
    parentPublicId: string | null;
    /** すぐ前に来る単位。先頭へ動かすときは null */
    afterPublicId: string | null;
};

type Props = {
    storyTitle: string;
    storiesHref: string;
    navItems: StoryNavItem[];
    lines: App.Data.Structure.LineData[];
    onAddLine: () => void;
    onAddSequence: (linePublicId: string) => void;
    onAddScene: (sequencePublicId: string) => void;
    onSelectLine: (publicId: string) => void;
    onSelectSequence: (publicId: string) => void;
    onSelectScene: (publicId: string) => void;
    /** 動かす先を選んでいる間だけ渡す */
    moving: MovingUnit | null;
    /** 動かす操作の送信中 */
    moveProcessing: boolean;
    onStartMove: (target: MovingUnit) => void;
    onCancelMove: () => void;
    onMove: (destination: MoveDestination) => void;
};

type MoveControls = Pick<
    Props,
    'moving' | 'moveProcessing' | 'onStartMove' | 'onCancelMove' | 'onMove'
> & {
    /** 動かす先が 1 つも無い種類は false */
    movable: Record<Unit, boolean>;
};

const unitStyles = {
    line: {
        cell: 'border-primary bg-primary text-primary-foreground',
        detail: 'text-primary-foreground/80',
    },
    sequence: {
        cell: 'bg-secondary text-secondary-foreground',
        detail: 'text-secondary-foreground/80',
    },
    scene: {
        cell: 'bg-card text-card-foreground',
        detail: 'text-muted-foreground',
    },
};

const moveGuides = {
    line: 'ラインの動かす先を選んでください。中のシークエンスとシーンも一緒に動きます。',
    sequence:
        'シークエンスの動かす先を選んでください。中のシーンも一緒に動きます。',
    scene: 'シーンの動かす先を選んでください。',
};

type UnitCellProps = {
    unit: Unit;
    publicId: string;
    summary: string;
    detail: string | null;
    onSelect: () => void;
    /** 渡したときだけ、中に追加するボタンを出す */
    add?: { label: string; onClick: () => void };
    move: MoveControls;
};

function UnitCell({
    unit,
    publicId,
    summary,
    detail,
    onSelect,
    add,
    move,
}: UnitCellProps) {
    const styles = unitStyles[unit];
    const choosing = move.moving !== null;
    const isMoving = move.moving?.publicId === publicId;
    const clampedSummary = (
        <span className="line-clamp-3 wrap-anywhere">{summary}</span>
    );

    return (
        <div
            className={cn(
                'rounded-lg border p-2',
                styles.cell,
                isMoving &&
                    'outline-2 -outline-offset-4 outline-current outline-dashed',
            )}
        >
            <div className="sticky left-8 flex w-44 flex-col gap-1">
                {choosing ? (
                    <div className="px-1 text-sm font-medium">
                        {clampedSummary}
                    </div>
                ) : (
                    <button
                        type="button"
                        aria-haspopup="dialog"
                        onClick={onSelect}
                        className="cursor-pointer px-1 text-left text-sm font-medium outline-none after:absolute after:inset-0 after:rounded-md hover:underline hover:underline-offset-4 focus-visible:after:ring-[3px] focus-visible:after:ring-ring"
                    >
                        {clampedSummary}
                    </button>
                )}
                {detail !== null && (
                    <p
                        className={cn(
                            'line-clamp-2 px-1 text-xs wrap-anywhere',
                            styles.detail,
                        )}
                    >
                        {detail}
                    </p>
                )}
                {(add || move.movable[unit]) && (
                    <div className="flex items-center justify-between">
                        {add && (
                            <Button
                                type="button"
                                variant="ghost"
                                size="sm"
                                aria-label={`「${summary}」に${add.label}`}
                                onClick={add.onClick}
                                className={cn(
                                    'relative z-10 px-1 text-xs has-[>svg]:px-1',
                                    choosing && 'invisible',
                                )}
                            >
                                <Plus aria-hidden />
                                {add.label}
                            </Button>
                        )}
                        {move.movable[unit] && (
                            <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                title="動かす"
                                aria-label={`「${summary}」を動かす`}
                                aria-pressed={isMoving}
                                disabled={isMoving && move.moveProcessing}
                                onClick={() =>
                                    isMoving
                                        ? move.onCancelMove()
                                        : move.onStartMove({ unit, publicId })
                                }
                                className={cn(
                                    'relative z-10 ml-auto size-8',
                                    choosing && !isMoving && 'invisible',
                                )}
                            >
                                <MoveHorizontal aria-hidden />
                            </Button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}

type UnitListProps<T> = {
    unit: Unit;
    label: string;
    /** ラインの一覧では null */
    parent: { publicId: string; summary: string } | null;
    items: T[];
    className: string;
    /** 動かす先が、中の単位の段も含めて占める行 */
    slotClassName?: string;
    move: MoveControls;
    children: (item: T) => ReactNode;
};

function UnitList<T extends { publicId: string; summary: string }>({
    unit,
    label,
    parent,
    items,
    className,
    slotClassName,
    move,
    children,
}: UnitListProps<T>) {
    const moving = move.moving?.unit === unit ? move.moving : null;

    if (items.length === 0 && moving === null) {
        return null;
    }

    const slotAt = (position: number) => {
        const before = items.at(position);
        const after = position === 0 ? undefined : items[position - 1];
        const staysInPlace = [before, after].some(
            (item) => item?.publicId === moving?.publicId,
        );

        if (moving === null || staysInPlace) {
            return null;
        }

        const head = parent ? `「${parent.summary}」の先頭` : '先頭';

        return (
            <li className={cn('grid', slotClassName)}>
                <button
                    type="button"
                    aria-label={`ここへ動かす（${after ? `「${after.summary}」の後ろ` : head}）`}
                    // disabled にすると、横にスクロールする領域がキーボードで操作できなくなる
                    aria-disabled={move.moveProcessing}
                    onClick={() => {
                        if (!move.moveProcessing) {
                            move.onMove({
                                parentPublicId: parent?.publicId ?? null,
                                afterPublicId: after?.publicId ?? null,
                            });
                        }
                    }}
                    className="flex min-h-16 w-8 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground text-xs text-foreground outline-none [writing-mode:vertical-rl] hover:bg-accent focus-visible:border-foreground focus-visible:bg-accent aria-disabled:cursor-default aria-disabled:opacity-50"
                >
                    ここへ
                </button>
            </li>
        );
    };

    return (
        <ol aria-label={label} className={className}>
            {items.map((item, i) => (
                <Fragment key={item.publicId}>
                    {slotAt(i)}
                    {children(item)}
                </Fragment>
            ))}
            {slotAt(items.length)}
        </ol>
    );
}

type SequenceColumnProps = Pick<
    Props,
    'onAddScene' | 'onSelectSequence' | 'onSelectScene'
> & { sequence: App.Data.Structure.SequenceData; move: MoveControls };

function SequenceColumn({
    sequence,
    onAddScene,
    onSelectSequence,
    onSelectScene,
    move,
}: SequenceColumnProps) {
    return (
        <li className="row-span-2 grid grid-rows-subgrid">
            <UnitCell
                unit="sequence"
                publicId={sequence.publicId}
                summary={sequence.summary}
                detail={sequence.detail}
                onSelect={() => onSelectSequence(sequence.publicId)}
                add={{
                    label: 'シーンを追加',
                    onClick: () => onAddScene(sequence.publicId),
                }}
                move={move}
            />
            <UnitList
                unit="scene"
                label={`「${sequence.summary}」のシーン`}
                parent={sequence}
                items={sequence.scenes}
                className="grid grid-flow-col gap-1.5"
                move={move}
            >
                {(scene) => (
                    <li className="grid">
                        <UnitCell
                            unit="scene"
                            publicId={scene.publicId}
                            summary={scene.summary}
                            detail={scene.detail}
                            onSelect={() => onSelectScene(scene.publicId)}
                            move={move}
                        />
                    </li>
                )}
            </UnitList>
        </li>
    );
}

type LineColumnProps = Omit<SequenceColumnProps, 'sequence'> &
    Pick<Props, 'onAddSequence' | 'onSelectLine'> & {
        line: App.Data.Structure.LineData;
    };

function LineColumn({
    line,
    onAddSequence,
    onSelectLine,
    move,
    ...sequenceHandlers
}: LineColumnProps) {
    return (
        <li className="row-span-3 grid grid-rows-subgrid">
            <UnitCell
                unit="line"
                publicId={line.publicId}
                summary={line.summary}
                detail={line.detail}
                onSelect={() => onSelectLine(line.publicId)}
                add={{
                    label: 'シークエンスを追加',
                    onClick: () => onAddSequence(line.publicId),
                }}
                move={move}
            />
            <UnitList
                unit="sequence"
                label={`「${line.summary}」のシークエンス`}
                parent={line}
                items={line.sequences}
                className="row-span-2 grid grid-flow-col grid-rows-subgrid gap-x-1.5"
                slotClassName="row-span-2"
                move={move}
            >
                {(sequence) => (
                    <SequenceColumn
                        sequence={sequence}
                        move={move}
                        {...sequenceHandlers}
                    />
                )}
            </UnitList>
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

export function StructurePage({
    storyTitle,
    storiesHref,
    navItems,
    lines,
    onAddLine,
    onAddSequence,
    onAddScene,
    onSelectLine,
    onSelectSequence,
    onSelectScene,
    moving,
    moveProcessing,
    onStartMove,
    onCancelMove,
    onMove,
}: Props) {
    const sequences = lines.flatMap((line) => line.sequences);
    const scenes = sequences.flatMap((sequence) => sequence.scenes);
    const move: MoveControls = {
        moving,
        moveProcessing,
        onStartMove,
        onCancelMove,
        onMove,
        movable: {
            line: lines.length > 1,
            sequence: lines.length > 1 || sequences.length > 1,
            scene: sequences.length > 1 || scenes.length > 1,
        },
    };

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
                        <h1 className="text-xl font-medium">構成</h1>
                        {moving ? (
                            <Button
                                type="button"
                                variant="outline"
                                disabled={moveProcessing}
                                onClick={onCancelMove}
                            >
                                動かすのをやめる
                            </Button>
                        ) : (
                            <Button type="button" onClick={onAddLine}>
                                ラインを追加
                            </Button>
                        )}
                    </div>
                    {lines.length === 0 ? (
                        <div className="flex flex-col gap-1 text-sm text-muted-foreground">
                            <p>まだラインがありません</p>
                            <p>
                                物語の大きな筋道をラインとして追加すると、その中にシークエンスとシーンを書けます。
                            </p>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-2">
                            <p
                                aria-live="polite"
                                className="text-sm text-muted-foreground"
                            >
                                {moving
                                    ? moveGuides[moving.unit]
                                    : '左から右へ、時系列の順に並びます'}
                            </p>
                            <div className="overflow-x-auto pb-3">
                                <div className="grid w-max grid-cols-[1.5rem_auto] grid-rows-[repeat(3,auto)] gap-1.5">
                                    <LaneLabel>ライン</LaneLabel>
                                    <LaneLabel>シークエンス</LaneLabel>
                                    <LaneLabel>シーン</LaneLabel>
                                    <UnitList
                                        unit="line"
                                        label="ライン"
                                        parent={null}
                                        items={lines}
                                        className="col-start-2 row-span-3 row-start-1 grid grid-flow-col grid-rows-subgrid gap-x-1.5"
                                        slotClassName="row-span-3"
                                        move={move}
                                    >
                                        {(line) => (
                                            <LineColumn
                                                line={line}
                                                onAddSequence={onAddSequence}
                                                onAddScene={onAddScene}
                                                onSelectLine={onSelectLine}
                                                onSelectSequence={
                                                    onSelectSequence
                                                }
                                                onSelectScene={onSelectScene}
                                                move={move}
                                            />
                                        )}
                                    </UnitList>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
