import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, test, vi } from 'vite-plus/test';
import StructureShow from '@/pages/Structure/Show';
import { controlRouterVisits } from '@/test/helpers/inertia';
import { openInertiaPage } from '@/test/helpers/inertia-app';
import {
    arrivalLine,
    arrivalScene,
    branchedLine,
    entranceSequence,
    lightLine,
    makeStructureShowProps,
    meetingScene,
    mysteryLine,
    searchSequence,
} from '@/test/helpers/structures';

vi.mock('@inertiajs/react', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@inertiajs/react')>();

    return { ...actual, Head: () => null };
});

afterEach(() => {
    vi.restoreAllMocks();
});

type User = ReturnType<typeof userEvent.setup>;

type Lines = App.Data.Structure.LineData[];

const storyPath = '/stories/q7RkZ2mWc9TbX4LpVn8Ys';
const structurePath = `${storyPath}/structure`;

const lines: Lines = [arrivalLine, branchedLine, mysteryLine, lightLine];

const [archiveSequence, voyageSequence, keeperSequence] =
    branchedLine.sequences;
const [doorScene, diaryScene] = archiveSequence.scenes;

const lineMove = {
    target: 'ライン',
    summary: branchedLine.summary,
    guide: /^ラインの動かす先を選んでください/,
    url: `${storyPath}/lines/${branchedLine.publicId}/position`,
    destination: '先頭',
    data: { after: null },
    movedLines: [branchedLine, arrivalLine, mysteryLine, lightLine],
};

const sequenceMove = {
    target: 'シークエンス',
    summary: entranceSequence.summary,
    guide: /^シークエンスの動かす先を選んでください/,
    url: `${storyPath}/sequences/${entranceSequence.publicId}/position`,
    destination: `「${archiveSequence.summary}」の後ろ`,
    data: { line: branchedLine.publicId, after: archiveSequence.publicId },
    movedLines: [
        { ...arrivalLine, sequences: [] },
        {
            ...branchedLine,
            sequences: [
                archiveSequence,
                entranceSequence,
                voyageSequence,
                keeperSequence,
            ],
        },
        mysteryLine,
        lightLine,
    ],
};

const sceneMove = {
    target: 'シーン',
    summary: doorScene.summary,
    guide: /^シーンの動かす先を選んでください/,
    url: `${storyPath}/scenes/${doorScene.publicId}/position`,
    destination: `「${arrivalScene.summary}」の後ろ`,
    data: {
        sequence: entranceSequence.publicId,
        after: arrivalScene.publicId,
    },
    movedLines: [
        {
            ...arrivalLine,
            sequences: [
                {
                    ...entranceSequence,
                    scenes: [arrivalScene, doorScene, meetingScene],
                },
            ],
        },
        {
            ...branchedLine,
            sequences: [
                { ...archiveSequence, scenes: [diaryScene] },
                voyageSequence,
                keeperSequence,
            ],
        },
        mysteryLine,
        lightLine,
    ],
};

const moves = [lineMove, sequenceMove, sceneMove];

type Move = (typeof moves)[number];

const destinations = [
    lineMove,
    {
        ...lineMove,
        destination: `「${lightLine.summary}」の後ろ`,
        data: { after: lightLine.publicId },
    },
    sequenceMove,
    {
        ...sequenceMove,
        destination: `「${branchedLine.summary}」の先頭`,
        data: { line: branchedLine.publicId, after: null },
    },
    {
        ...sequenceMove,
        destination: `「${searchSequence.summary}」の後ろ`,
        data: { line: mysteryLine.publicId, after: searchSequence.publicId },
    },
    {
        ...sequenceMove,
        destination: `「${lightLine.summary}」の先頭`,
        data: { line: lightLine.publicId, after: null },
    },
    {
        ...sequenceMove,
        summary: archiveSequence.summary,
        url: `${storyPath}/sequences/${archiveSequence.publicId}/position`,
        destination: `「${voyageSequence.summary}」の後ろ`,
        data: { line: branchedLine.publicId, after: voyageSequence.publicId },
    },
    sceneMove,
    {
        ...sceneMove,
        destination: `「${entranceSequence.summary}」の先頭`,
        data: { sequence: entranceSequence.publicId, after: null },
    },
    {
        ...sceneMove,
        destination: `「${diaryScene.summary}」の後ろ`,
        data: {
            sequence: archiveSequence.publicId,
            after: diaryScene.publicId,
        },
    },
    {
        ...sceneMove,
        destination: `「${voyageSequence.summary}」の先頭`,
        data: { sequence: voyageSequence.publicId, after: null },
    },
    {
        ...sceneMove,
        destination: `「${searchSequence.summary}」の先頭`,
        data: { sequence: searchSequence.publicId, after: null },
    },
];

function moveButton(summary: string) {
    return screen.getByRole('button', { name: `「${summary}」を動かす` });
}

function destinationButton(destination: string) {
    return screen.getByRole('button', {
        name: `ここへ動かす（${destination}）`,
    });
}

function cancelButton() {
    return screen.getByRole('button', { name: '動かすのをやめる' });
}

/** ライン・その中のシークエンス・その中のシーンの順に、概要を 1 列に並べたもの */
function summariesOf(units: Lines) {
    return units.flatMap((line) => [
        line.summary,
        ...line.sequences.flatMap((sequence) => [
            sequence.summary,
            ...sequence.scenes.map((scene) => scene.summary),
        ]),
    ]);
}

function shownSummaries() {
    return summariesOf(lines)
        .map((summary) => screen.getByText(summary))
        .toSorted((a, b) =>
            a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING
                ? -1
                : 1,
        )
        .map((element) => element.textContent);
}

function expectChoosing({ summary, guide }: Pick<Move, 'summary' | 'guide'>) {
    expect(screen.getByText(guide)).toBeVisible();
    expect(cancelButton()).toBeVisible();
    expect(moveButton(summary)).toHaveAttribute('aria-pressed', 'true');
}

function expectNotChoosing() {
    expect(screen.getByText('左から右へ、時系列の順に並びます')).toBeVisible();
    expect(screen.getByRole('button', { name: 'ラインを追加' })).toBeVisible();
    expect(
        screen.queryByRole('button', { name: '動かすのをやめる' }),
    ).not.toBeInTheDocument();
    expect(
        screen.queryByRole('button', { name: /^ここへ動かす/ }),
    ).not.toBeInTheDocument();
}

async function startMove(
    user: User,
    move: Pick<Move, 'summary' | 'guide'>,
): Promise<void> {
    await user.click(moveButton(move.summary));
    expectChoosing(move);
}

const cancelWays = [
    {
        way: '「動かすのをやめる」',
        cancel: (user: User) => user.click(cancelButton()),
    },
    {
        way: '動かしている単位の動かすボタン',
        cancel: (user: User, { summary }: Move) =>
            user.click(moveButton(summary)),
    },
];

describe('単位を動かす', () => {
    test.each(moves)(
        '$target の動かすボタンを押すと、その種類の動かす先を選ぶ状態になり、何も送信されず、編集のモーダルも開かない',
        async (move) => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<StructureShow {...makeStructureShowProps(lines)} />);

            await startMove(user, move);

            expect(destinationButton(move.destination)).toBeVisible();
            expect(visits.sent()).toHaveLength(0);
            expect(
                screen.queryByRole('dialog', { hidden: true }),
            ).not.toBeInTheDocument();
        },
    );

    test.each(destinations)(
        '$target「$summary」の動かす先に「$destination」を選ぶと、その単位の URL へ、選んだ場所が PUT で 1 回送られる',
        async ({ url, destination, data, ...move }) => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<StructureShow {...makeStructureShowProps(lines)} />);

            await startMove(user, move);
            await user.click(destinationButton(destination));

            expect(visits.sent()).toEqual([{ url, method: 'put', data }]);
        },
    );

    test.each(moves)(
        '$target を動かすのに成功すると、選ぶ状態が終わって新しい並びの構成に戻り、縦と横のスクロール位置は保たれる',
        async (move) => {
            const user = userEvent.setup();
            const openedPage = (shownLines: Lines) => ({
                component: 'Structure/Show',
                url: structurePath,
                props: { ...makeStructureShowProps(shownLines) },
            });
            const page = await openInertiaPage(
                openedPage(lines),
                StructureShow,
            );
            const scroller = screen
                .getByRole('list', { name: 'ライン' })
                .closest('.overflow-x-auto');

            if (!scroller) {
                throw new Error('横にスクロールする領域が無い');
            }

            scroller.scrollLeft = 240;
            // Inertia は、縦のスクロール位置を保たないときに window.scrollTo(0, 0) を呼ぶ
            const scrollTo = vi.spyOn(window, 'scrollTo');

            await startMove(user, move);
            await user.click(destinationButton(move.destination));
            await page.respond(openedPage(move.movedLines));

            await waitFor(() => expectNotChoosing());
            expect(shownSummaries()).toEqual(summariesOf(move.movedLines));
            expect(scrollTo).not.toHaveBeenCalled();
            expect(scroller).toBeInTheDocument();
            expect(scroller.scrollLeft).toBe(240);
        },
    );

    test.each(moves)(
        '$target の送信が失敗すると、並びは変わらず、選ぶ状態のままで、もう一度選べる',
        async (move) => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<StructureShow {...makeStructureShowProps(lines)} />);

            await startMove(user, move);
            await user.click(destinationButton(move.destination));
            await visits.fail({ after: '動かす先を選び直してください' });

            expectChoosing(move);
            expect(shownSummaries()).toEqual(summariesOf(lines));

            await user.click(destinationButton(move.destination));

            expect(visits.sent()).toHaveLength(2);
        },
    );

    test.each(moves)(
        '$target の送信中は、重ねて押しても送信は 1 回だけで、選ぶ状態もやめられない',
        async (move) => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<StructureShow {...makeStructureShowProps(lines)} />);

            await startMove(user, move);
            await user.dblClick(destinationButton(move.destination));

            for (const destination of screen.getAllByRole('button', {
                name: /^ここへ動かす/,
            })) {
                await user.click(destination);
            }

            for (const { cancel } of cancelWays) {
                await cancel(user, move);
                expectChoosing(move);
            }

            expect(visits.sent()).toHaveLength(1);

            await visits.succeed();

            expectNotChoosing();
        },
    );

    test.each(
        moves.flatMap((move) =>
            cancelWays.map((cancelWay) => ({ ...move, ...cancelWay })),
        ),
    )(
        '$target の動かす先を選んでいるときに $way を押すと、何も送信されずに元の画面に戻る',
        async ({ cancel, ...move }) => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<StructureShow {...makeStructureShowProps(lines)} />);

            await startMove(user, move);
            await cancel(user, move);

            expectNotChoosing();
            expect(shownSummaries()).toEqual(summariesOf(lines));
            expect(visits.sent()).toHaveLength(0);
        },
    );
});
