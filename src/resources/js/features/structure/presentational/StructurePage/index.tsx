import { Link } from '@inertiajs/react';
import { ArrowLeft, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    StoryNav,
    type StoryNavItem,
} from '@/features/story/presentational/StoryNav';
import { cn } from '@/lib/utils';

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

type UnitCellProps = {
    unit: keyof typeof unitStyles;
    summary: string;
    detail: string | null;
    onSelect: () => void;
    /** 渡したときだけ、中に追加するボタンを出す */
    add?: { label: string; onClick: () => void };
};

function UnitCell({ unit, summary, detail, onSelect, add }: UnitCellProps) {
    const styles = unitStyles[unit];

    return (
        <div className={cn('rounded-lg border p-2', styles.cell)}>
            <div className="sticky left-8 flex w-44 flex-col gap-1">
                <button
                    type="button"
                    aria-haspopup="dialog"
                    onClick={onSelect}
                    className="cursor-pointer px-1 text-left text-sm font-medium outline-none after:absolute after:inset-0 after:rounded-md hover:underline hover:underline-offset-4 focus-visible:after:ring-[3px] focus-visible:after:ring-ring"
                >
                    <span className="line-clamp-3 wrap-anywhere">
                        {summary}
                    </span>
                </button>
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
                {add && (
                    <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        aria-label={`「${summary}」に${add.label}`}
                        onClick={add.onClick}
                        className="relative z-10 self-start px-1 text-xs has-[>svg]:px-1"
                    >
                        <Plus aria-hidden />
                        {add.label}
                    </Button>
                )}
            </div>
        </div>
    );
}

type SequenceColumnProps = Pick<
    Props,
    'onAddScene' | 'onSelectSequence' | 'onSelectScene'
> & { sequence: App.Data.Structure.SequenceData };

function SequenceColumn({
    sequence,
    onAddScene,
    onSelectSequence,
    onSelectScene,
}: SequenceColumnProps) {
    return (
        <li className="row-span-2 grid grid-rows-subgrid">
            <UnitCell
                unit="sequence"
                summary={sequence.summary}
                detail={sequence.detail}
                onSelect={() => onSelectSequence(sequence.publicId)}
                add={{
                    label: 'シーンを追加',
                    onClick: () => onAddScene(sequence.publicId),
                }}
            />
            {sequence.scenes.length > 0 && (
                <ol
                    aria-label={`「${sequence.summary}」のシーン`}
                    className="grid grid-flow-col gap-1.5"
                >
                    {sequence.scenes.map((scene) => (
                        <li key={scene.publicId} className="grid">
                            <UnitCell
                                unit="scene"
                                summary={scene.summary}
                                detail={scene.detail}
                                onSelect={() => onSelectScene(scene.publicId)}
                            />
                        </li>
                    ))}
                </ol>
            )}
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
    ...sequenceHandlers
}: LineColumnProps) {
    return (
        <li className="row-span-3 grid grid-rows-subgrid">
            <UnitCell
                unit="line"
                summary={line.summary}
                detail={line.detail}
                onSelect={() => onSelectLine(line.publicId)}
                add={{
                    label: 'シークエンスを追加',
                    onClick: () => onAddSequence(line.publicId),
                }}
            />
            {line.sequences.length > 0 && (
                <ol
                    aria-label={`「${line.summary}」のシークエンス`}
                    className="row-span-2 grid grid-flow-col grid-rows-subgrid gap-x-1.5"
                >
                    {line.sequences.map((sequence) => (
                        <SequenceColumn
                            key={sequence.publicId}
                            sequence={sequence}
                            {...sequenceHandlers}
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
}: Props) {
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
                        <Button type="button" onClick={onAddLine}>
                            ラインを追加
                        </Button>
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
                            <p className="text-sm text-muted-foreground">
                                左から右へ、時系列の順に並びます
                            </p>
                            <div className="overflow-x-auto pb-3">
                                <div className="grid w-max grid-cols-[1.5rem_auto] grid-rows-[repeat(3,auto)] gap-1.5">
                                    <LaneLabel>ライン</LaneLabel>
                                    <LaneLabel>シークエンス</LaneLabel>
                                    <LaneLabel>シーン</LaneLabel>
                                    <ol
                                        aria-label="ライン"
                                        className="col-start-2 row-span-3 row-start-1 grid grid-flow-col grid-rows-subgrid gap-x-1.5"
                                    >
                                        {lines.map((line) => (
                                            <LineColumn
                                                key={line.publicId}
                                                line={line}
                                                onAddSequence={onAddSequence}
                                                onAddScene={onAddScene}
                                                onSelectLine={onSelectLine}
                                                onSelectSequence={
                                                    onSelectSequence
                                                }
                                                onSelectScene={onSelectScene}
                                            />
                                        ))}
                                    </ol>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
