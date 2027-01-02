import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, test, vi } from 'vite-plus/test';
import RelationshipMapShow from '@/pages/RelationshipMap/Show';
import { controlRouterVisits } from '@/test/helpers/inertia';
import {
    absentCharacters,
    dogEntrance,
    grandfatherExit,
    makeRelationshipMapShowProps,
    meetDogScene,
    presentCharacters,
} from '@/test/helpers/relationship-maps';

vi.mock('@inertiajs/react', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@inertiajs/react')>();

    return { ...actual, Head: () => null };
});

// jsdom に無く、Checkbox が大きさを測るために使う
window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
};

afterEach(() => {
    vi.restoreAllMocks();
});

type User = ReturnType<typeof userEvent.setup>;

const storyPath = '/stories/q7RkZ2mWc9TbX4LpVn8Ys';
const mapPath = `${storyPath}/relationship-map`;
const changesPath = `${storyPath}/presence-changes`;
const enterHeading = '人物を登場させる';
const [momotaro, dog] = presentCharacters;
const [grandfather, grandmother, ogre] = absentCharacters;

const positions = [
    {
        label: meetDogScene.summary,
        selected: {
            position: meetDogScene.publicId,
            summary: meetDogScene.summary,
        },
    },
    { label: '物語の始まり', selected: { position: 'start', summary: null } },
];

function dialog(heading: string) {
    return screen.getByRole('dialog', { name: heading });
}

function button(heading: string, name: string) {
    return within(dialog(heading)).getByRole('button', { name });
}

function checkbox(name: string) {
    return within(dialog(enterHeading)).getByRole('checkbox', { name });
}

async function expectNoDialog() {
    await waitFor(() =>
        expect(
            screen.queryByRole('dialog', { hidden: true }),
        ).not.toBeInTheDocument(),
    );
}

async function openEnterDialog(user: User) {
    await user.click(screen.getByRole('button', { name: enterHeading }));
    await waitFor(() => expect(dialog(enterHeading)).toBeVisible());
}

async function openExitDialog(user: User, name: string) {
    const figure = screen.getByRole('list', { name: '登場している人物' });

    await user.click(within(figure).getByRole('button', { name }));
    await waitFor(() => expect(dialog(name)).toBeVisible());
}

function expectUnchecked() {
    const checkboxes = within(dialog(enterHeading)).getAllByRole('checkbox');

    expect(checkboxes).toEqual(
        absentCharacters.map(({ name }) => checkbox(name)),
    );

    for (const element of checkboxes) {
        expect(element).not.toBeChecked();
    }
}

async function clickOutside(user: User) {
    const overlay = document.querySelector('[data-slot="dialog-overlay"]');

    if (!overlay) {
        throw new Error('モーダルの外側が無い');
    }

    await user.click(overlay);
}

const closeWays = [
    {
        way: '「キャンセル」',
        close: (user: User, heading: string) =>
            user.click(button(heading, 'キャンセル')),
    },
    {
        way: '閉じるボタン',
        close: (user: User, heading: string) =>
            user.click(button(heading, 'Close')),
    },
    { way: 'Esc', close: (user: User) => user.keyboard('{Escape}') },
    { way: 'モーダルの外', close: clickOutside },
];

describe('相関図のページの表示', () => {
    test('「作品一覧に戻る」の行き先は /stories', () => {
        render(<RelationshipMapShow {...makeRelationshipMapShowProps()} />);

        expect(
            screen.getByRole('link', { name: '作品一覧に戻る' }),
        ).toHaveAttribute('href', '/stories');
    });

    test('構成がなければ、「構成」の行き先はその作品の構成のページ', () => {
        render(
            <RelationshipMapShow
                {...makeRelationshipMapShowProps({
                    lines: [],
                    selected: { position: 'start', summary: null },
                })}
            />,
        );

        expect(
            within(screen.getByText(/^まだ構成がありません。/)).getByRole(
                'link',
                { name: '構成' },
            ),
        ).toHaveAttribute('href', `${storyPath}/structure`);
    });

    test('登場人物がいなければ、「登場人物を追加」の行き先はその作品の登場人物を追加するページ', () => {
        render(
            <RelationshipMapShow
                {...makeRelationshipMapShowProps({
                    presentCharacters: [],
                    absentCharacters: [],
                    presenceChanges: [],
                })}
            />,
        );

        expect(
            screen.getByRole('link', { name: '登場人物を追加' }),
        ).toHaveAttribute('href', `${storyPath}/characters/create`);
    });

    test('作品内ナビに「相関図」があり、「相関図」だけが今いるページになる', () => {
        render(<RelationshipMapShow {...makeRelationshipMapShowProps()} />);

        const links = within(
            screen.getByRole('navigation', { name: '作品内ナビ' }),
        ).getAllByRole('link');

        expect(
            links
                .filter((link) => link.hasAttribute('aria-current'))
                .map((link) => ({
                    label: link.textContent,
                    href: link.getAttribute('href'),
                    current: link.getAttribute('aria-current'),
                })),
        ).toEqual([{ label: '相関図', href: mapPath, current: 'page' }]);
    });
});

describe('人物を登場させる', () => {
    test.each(positions)(
        '「$label」で「人物を登場させる」を押すと、まだ登場していない人物が、どれもチェックされていない状態でモーダルに出る',
        async ({ label, selected }) => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(
                <RelationshipMapShow
                    {...makeRelationshipMapShowProps({ selected })}
                />,
            );

            await openEnterDialog(user);

            expectUnchecked();
            expect(dialog(enterHeading)).toHaveAccessibleDescription(
                `「${label}」の変化として記録します。`,
            );
            expect(visits.sent()).toHaveLength(0);
        },
    );

    test.each(closeWays)(
        'チェックして $way で閉じると何も送信されず、開き直すとチェックは残っていない',
        async ({ close }) => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<RelationshipMapShow {...makeRelationshipMapShowProps()} />);

            await openEnterDialog(user);
            await user.click(checkbox(grandfather.name));
            expect(checkbox(grandfather.name)).toBeChecked();
            await close(user, enterHeading);
            await expectNoDialog();
            await openEnterDialog(user);

            expectUnchecked();
            expect(visits.sent()).toHaveLength(0);
        },
    );

    test.each(positions)(
        '「$label」で「登場させる」を押すと、チェックした人物だけが entrance で 1 回送られ、成功するとモーダルが閉じる',
        async ({ selected }) => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            const { rerender } = render(
                <RelationshipMapShow
                    {...makeRelationshipMapShowProps({ selected })}
                />,
            );

            await openEnterDialog(user);
            await user.click(checkbox(grandfather.name));
            await user.click(checkbox(grandmother.name));
            await user.click(checkbox(ogre.name));
            await user.click(checkbox(grandmother.name));
            await user.click(button(enterHeading, '登場させる'));

            expect(visits.sent()).toEqual([
                {
                    url: changesPath,
                    method: 'post',
                    data: {
                        position: selected.position,
                        type: 'entrance',
                        characters: [grandfather.publicId, ogre.publicId],
                    },
                },
            ]);

            // Inertia は、新しい props を渡してから onSuccess を呼ぶ
            rerender(
                <RelationshipMapShow
                    {...makeRelationshipMapShowProps({
                        selected,
                        presentCharacters: [
                            momotaro,
                            grandfather,
                            dog,
                            ogre,
                        ].map((character) => ({
                            ...character,
                            enteredHere: false,
                        })),
                        absentCharacters: [grandmother],
                    })}
                />,
            );
            await visits.succeed();

            await expectNoDialog();

            await openEnterDialog(user);
            expect(
                within(dialog(enterHeading)).getAllByRole('checkbox'),
            ).toEqual([checkbox(grandmother.name)]);
            expect(checkbox(grandmother.name)).not.toBeChecked();
        },
    );

    test('送信中は、重ねて押しても送信は 1 回だけで、どの操作でもモーダルは閉じない', async () => {
        const visits = controlRouterVisits();
        const user = userEvent.setup();
        render(<RelationshipMapShow {...makeRelationshipMapShowProps()} />);

        await openEnterDialog(user);
        await user.click(checkbox(grandfather.name));
        await user.click(button(enterHeading, '登場させる'));
        await user.click(button(enterHeading, '登場させる'));

        for (const { close } of closeWays) {
            await close(user, enterHeading);

            expect(dialog(enterHeading)).toBeVisible();
        }

        expect(visits.sent()).toHaveLength(1);
    });
});

describe('人物を退場させる', () => {
    test.each(closeWays)(
        '図の人物を押すとその人物のモーダルが開き、$way で閉じると何も送信されない',
        async ({ close }) => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<RelationshipMapShow {...makeRelationshipMapShowProps()} />);

            await openExitDialog(user, momotaro.name);
            expect(dialog(momotaro.name)).toHaveAccessibleDescription(
                `退場させると、「${meetDogScene.summary}」の変化として記録します。`,
            );
            await close(user, momotaro.name);

            await expectNoDialog();
            expect(visits.sent()).toHaveLength(0);
        },
    );

    test.each(
        positions.flatMap((position) =>
            [momotaro, dog].map((character) => ({ ...position, character })),
        ),
    )(
        '「$label」で「$character.name」の「ここで退場させる」を押すと、その人物だけが exit で 1 回送られ、成功するとモーダルが閉じる',
        async ({ selected, character }) => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            const { rerender } = render(
                <RelationshipMapShow
                    {...makeRelationshipMapShowProps({ selected })}
                />,
            );

            await openExitDialog(user, character.name);
            await user.click(button(character.name, 'ここで退場させる'));

            expect(visits.sent()).toEqual([
                {
                    url: changesPath,
                    method: 'post',
                    data: {
                        position: selected.position,
                        type: 'exit',
                        characters: [character.publicId],
                    },
                },
            ]);

            // Inertia は、新しい props を渡してから onSuccess を呼ぶ
            rerender(
                <RelationshipMapShow
                    {...makeRelationshipMapShowProps({
                        selected,
                        presentCharacters: presentCharacters
                            .filter((present) => present !== character)
                            .map((present) => ({
                                ...present,
                                enteredHere: false,
                            })),
                        absentCharacters: [character, ...absentCharacters],
                    })}
                />,
            );
            await visits.succeed();

            await expectNoDialog();
        },
    );

    test('送信中は、重ねて押しても送信は 1 回だけで、どの操作でもモーダルは閉じない', async () => {
        const visits = controlRouterVisits();
        const user = userEvent.setup();
        render(<RelationshipMapShow {...makeRelationshipMapShowProps()} />);

        await openExitDialog(user, dog.name);
        await user.click(button(dog.name, 'ここで退場させる'));
        await user.click(button(dog.name, 'ここで退場させる'));

        for (const { close } of closeWays) {
            await close(user, dog.name);

            expect(dialog(dog.name)).toBeVisible();
        }

        expect(visits.sent()).toHaveLength(1);
    });
});

describe('記録を消す', () => {
    test.each([
        { change: dogEntrance, name: '「犬が登場」の記録を消す' },
        { change: grandfatherExit, name: '「おじいさんが退場」の記録を消す' },
    ])(
        '$name を押すと、確認なしで、その記録の DELETE が送られ、送信中に重ねて押しても 1 回だけ',
        async ({ change, name }) => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<RelationshipMapShow {...makeRelationshipMapShowProps()} />);

            await user.click(screen.getByRole('button', { name }));
            await user.click(screen.getByRole('button', { name }));

            expect(
                screen.queryByRole('dialog', { hidden: true }),
            ).not.toBeInTheDocument();
            expect(
                visits.sent().map(({ method, url }) => ({ method, url })),
            ).toEqual([
                { method: 'delete', url: `${changesPath}/${change.publicId}` },
            ]);
        },
    );
});
