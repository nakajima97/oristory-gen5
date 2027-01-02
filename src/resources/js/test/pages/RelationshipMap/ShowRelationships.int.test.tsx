import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, test, vi } from 'vite-plus/test';
import RelationshipMapShow from '@/pages/RelationshipMap/Show';
import { controlRouterVisits } from '@/test/helpers/inertia';
import {
    conflict,
    loyalty,
    makeRelatedMapShowProps,
    meetDogScene,
    relatedCharacters,
    rivalryEnd,
    trust,
    trustChange,
} from '@/test/helpers/relationship-maps';

vi.mock('@inertiajs/react', async (importOriginal) => {
    const actual = await importOriginal<typeof import('@inertiajs/react')>();

    return { ...actual, Head: () => null };
});

// jsdom に無く、Checkbox と Select が使う
window.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
};
Element.prototype.hasPointerCapture = () => false;
Element.prototype.releasePointerCapture = () => {};
Element.prototype.scrollIntoView = () => {};

afterEach(() => {
    vi.restoreAllMocks();
});

type User = ReturnType<typeof userEvent.setup>;
type CharacterField = '誰から' | '誰へ';

const changesPath = '/stories/q7RkZ2mWc9TbX4LpVn8Ys/relationship-changes';
const addHeading = '関係を追加';
const unselected = '選んでください';
const { momotaro, dog, monkey } = relatedCharacters;

const positions = [
    {
        positionLabel: meetDogScene.summary,
        selected: {
            position: meetDogScene.publicId,
            summary: meetDogScene.summary,
        },
    },
    {
        positionLabel: '物語の始まり',
        selected: { position: 'start', summary: null },
    },
];

function dialog(heading: string) {
    return screen.getByRole('dialog', { name: heading });
}

function button(heading: string, name: string) {
    return within(dialog(heading)).getByRole('button', { name });
}

function characterSelect(name: CharacterField) {
    return within(dialog(addHeading)).getByRole('combobox', { name });
}

function labelInput(heading: string) {
    return within(dialog(heading)).getByRole('textbox', { name: '関係' });
}

async function expectNoDialog() {
    await waitFor(() =>
        expect(
            screen.queryByRole('dialog', { hidden: true }),
        ).not.toBeInTheDocument(),
    );
}

async function openAddDialog(user: User) {
    await user.click(screen.getByRole('button', { name: addHeading }));
    await waitFor(() => expect(dialog(addHeading)).toBeVisible());
}

async function openOptions(user: User, name: CharacterField) {
    await user.click(characterSelect(name));

    return screen.findAllByRole('option');
}

async function selectCharacter(
    user: User,
    name: CharacterField,
    character: { name: string },
) {
    await openOptions(user, name);
    await user.click(screen.getByRole('option', { name: character.name }));
    await waitFor(() =>
        expect(characterSelect(name)).toHaveTextContent(character.name),
    );
}

async function fillAddDialog(user: User) {
    await selectCharacter(user, '誰から', monkey);
    await selectCharacter(user, '誰へ', momotaro);
    await user.type(labelInput(addHeading), '尊敬');
}

function expectAddDialog(source: string, target: string, label: string) {
    expect(characterSelect('誰から')).toHaveTextContent(source);
    expect(characterSelect('誰へ')).toHaveTextContent(target);
    expect(labelInput(addHeading)).toHaveValue(label);
}

function expectNoErrors() {
    for (const control of [
        characterSelect('誰から'),
        characterSelect('誰へ'),
        labelInput(addHeading),
    ]) {
        expect(control).toBeValid();
        expect(control).not.toHaveAccessibleDescription();
    }
}

type Relationship = typeof trust;

const edits = [
    { heading: '桃太郎 → 犬', relationship: trust },
    { heading: '犬 → 桃太郎', relationship: loyalty },
];

async function openEditDialog(
    user: User,
    { heading, relationship }: { heading: string; relationship: Relationship },
) {
    await user.click(
        within(
            screen.getByRole('list', { name: '登場している人物どうしの関係' }),
        ).getByText(relationship.label),
    );
    await waitFor(() => expect(dialog(heading)).toBeVisible());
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

describe('関係を追加する', () => {
    test.each(positions)(
        '「$positionLabel」で「関係を追加」を押すと、何も選ばれておらず何も入力されていないモーダルが開く',
        async ({ positionLabel, selected }) => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(
                <RelationshipMapShow
                    {...makeRelatedMapShowProps({ selected })}
                />,
            );

            await openAddDialog(user);

            expect(dialog(addHeading)).toHaveAccessibleDescription(
                `「${positionLabel}」の変化として記録します。`,
            );
            expectAddDialog(unselected, unselected, '');
            expectNoErrors();
            expect(visits.sent()).toHaveLength(0);
        },
    );

    test.each(closeWays)(
        '入力の途中で $way で閉じると、破棄の確認も送信もなく閉じ、開き直すと前の入力は残っていない',
        async ({ close }) => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<RelationshipMapShow {...makeRelatedMapShowProps()} />);

            await openAddDialog(user);
            await fillAddDialog(user);
            await close(user, addHeading);
            await expectNoDialog();
            await openAddDialog(user);

            expectAddDialog(unselected, unselected, '');
            expect(visits.sent()).toHaveLength(0);
        },
    );

    test('「誰へ」の選択肢には、「誰から」で選んだ人物が出ない', async () => {
        const user = userEvent.setup();
        render(<RelationshipMapShow {...makeRelatedMapShowProps()} />);

        await openAddDialog(user);
        const sources = await openOptions(user, '誰から');
        expect(sources.map((option) => option.textContent)).toEqual([
            momotaro.name,
            dog.name,
            monkey.name,
        ]);
        await user.click(sources[1]);
        await waitFor(() =>
            expect(characterSelect('誰から')).toHaveTextContent(dog.name),
        );

        const targets = await openOptions(user, '誰へ');
        expect(targets.map((option) => option.textContent)).toEqual([
            momotaro.name,
            monkey.name,
        ]);
    });

    test('「誰へ」で選んでいる人物を「誰から」で選ぶと、「誰へ」は選んでいない状態に戻る', async () => {
        const user = userEvent.setup();
        render(<RelationshipMapShow {...makeRelatedMapShowProps()} />);

        await openAddDialog(user);
        await selectCharacter(user, '誰へ', monkey);
        await selectCharacter(user, '誰から', dog);
        expectAddDialog(dog.name, monkey.name, '');

        await selectCharacter(user, '誰から', monkey);
        expectAddDialog(monkey.name, unselected, '');
    });

    test('選んだ向きの関係が図にすでにあるときだけ、そのラベルから変わることが出る', async () => {
        const user = userEvent.setup();
        render(<RelationshipMapShow {...makeRelatedMapShowProps()} />);
        const notice = () => within(dialog(addHeading)).queryByRole('status');

        await openAddDialog(user);
        expect(notice()).not.toBeInTheDocument();
        await selectCharacter(user, '誰から', dog);
        expect(notice()).not.toBeInTheDocument();

        for (const [target, { label }] of [
            [momotaro, loyalty],
            [monkey, conflict],
        ] as const) {
            await selectCharacter(user, '誰へ', target);
            expect(notice()).toHaveTextContent(`「${label}」から変わります。`);
        }

        // 反対の向き（犬 → 猿）の関係だけがある
        await selectCharacter(user, '誰から', monkey);
        await selectCharacter(user, '誰へ', dog);
        expect(notice()).not.toBeInTheDocument();
    });

    test.each(positions)(
        '「$positionLabel」で「追加」を押すと、今の位置・set・選んだ 2 人・ラベルが 1 回だけ送られ、成功するとモーダルが閉じる',
        async ({ selected }) => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            const { rerender } = render(
                <RelationshipMapShow
                    {...makeRelatedMapShowProps({ selected })}
                />,
            );

            await openAddDialog(user);
            await fillAddDialog(user);
            await user.click(button(addHeading, '追加'));

            expect(visits.sent()).toEqual([
                {
                    url: changesPath,
                    method: 'post',
                    data: {
                        position: selected.position,
                        type: 'set',
                        source: monkey.publicId,
                        target: momotaro.publicId,
                        label: '尊敬',
                    },
                },
            ]);

            // Inertia は、新しい props を渡してから onSuccess を呼ぶ
            rerender(
                <RelationshipMapShow
                    {...makeRelatedMapShowProps({
                        selected,
                        relationships: [
                            trust,
                            loyalty,
                            conflict,
                            {
                                sourcePublicId: monkey.publicId,
                                targetPublicId: momotaro.publicId,
                                label: '尊敬',
                                changedHere: true,
                            },
                        ],
                    })}
                />,
            );
            await visits.succeed();
            await expectNoDialog();

            await openAddDialog(user);
            expectAddDialog(unselected, unselected, '');
        },
    );

    test('エラーなら、入力を残したままエラーが出て、閉じて開き直すとエラーも入力も残っていない', async () => {
        const visits = controlRouterVisits();
        const user = userEvent.setup();
        const errors = {
            source: '誰からの関係かを選んでください',
            target: '別の人物を選んでください',
            label: '関係は255文字以内で入力してください',
        };
        render(<RelationshipMapShow {...makeRelatedMapShowProps()} />);

        await openAddDialog(user);
        await fillAddDialog(user);
        await user.click(button(addHeading, '追加'));
        await visits.fail(errors);

        expectAddDialog(monkey.name, momotaro.name, '尊敬');
        expect(characterSelect('誰から')).toHaveAccessibleDescription(
            errors.source,
        );
        expect(characterSelect('誰へ')).toHaveAccessibleDescription(
            errors.target,
        );
        expect(labelInput(addHeading)).toHaveAccessibleDescription(
            errors.label,
        );

        await user.click(button(addHeading, 'キャンセル'));
        await expectNoDialog();
        await openAddDialog(user);

        expectAddDialog(unselected, unselected, '');
        expectNoErrors();
    });

    test('送信中は、重ねて押しても送信は 1 回だけで、どの操作でもモーダルは閉じない', async () => {
        const visits = controlRouterVisits();
        const user = userEvent.setup();
        render(<RelationshipMapShow {...makeRelatedMapShowProps()} />);

        await openAddDialog(user);
        await fillAddDialog(user);
        await user.click(button(addHeading, '追加'));
        await user.click(button(addHeading, '追加'));

        for (const { close } of closeWays) {
            await close(user, addHeading);

            expect(dialog(addHeading)).toBeVisible();
        }

        expect(visits.sent()).toHaveLength(1);
    });
});

describe('関係を変える・終える', () => {
    test.each(
        positions.flatMap((position) =>
            edits.map((edit) => ({ ...position, ...edit })),
        ),
    )(
        '「$positionLabel」で図の「$heading」のラベルを押すと、今のラベルが入ったモーダルが開く',
        async ({ positionLabel, selected, ...edit }) => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(
                <RelationshipMapShow
                    {...makeRelatedMapShowProps({ selected })}
                />,
            );

            await openEditDialog(user, edit);

            expect(dialog(edit.heading)).toHaveAccessibleDescription(
                `「${positionLabel}」の変化として記録します。`,
            );
            expect(labelInput(edit.heading)).toHaveValue(
                edit.relationship.label,
            );
            expect(visits.sent()).toHaveLength(0);
        },
    );

    test('「変更する」は、ラベルが今と同じ間は、前後の空白だけが違っても押せない', async () => {
        const user = userEvent.setup();
        const [edit] = edits;
        const input = () => labelInput(edit.heading);
        const submit = () => button(edit.heading, '変更する');
        render(<RelationshipMapShow {...makeRelatedMapShowProps()} />);

        await openEditDialog(user, edit);
        expect(submit()).toBeDisabled();

        await user.clear(input());
        await user.type(input(), ` 　${edit.relationship.label} 　`);
        expect(submit()).toBeDisabled();

        await user.type(input(), '関係');
        expect(submit()).toBeEnabled();

        await user.clear(input());
        await user.type(input(), edit.relationship.label);
        expect(submit()).toBeDisabled();
    });

    test.each(closeWays)(
        '入力の途中で $way で閉じると、破棄の確認も送信もなく閉じ、開き直すと今のラベルが入っている',
        async ({ close }) => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            const [edit, otherEdit] = edits;
            render(<RelationshipMapShow {...makeRelatedMapShowProps()} />);

            await openEditDialog(user, edit);
            await user.type(labelInput(edit.heading), '関係');
            await close(user, edit.heading);
            await expectNoDialog();

            for (const reopened of [edit, otherEdit]) {
                await openEditDialog(user, reopened);
                expect(labelInput(reopened.heading)).toHaveValue(
                    reopened.relationship.label,
                );
                await close(user, reopened.heading);
                await expectNoDialog();
            }

            expect(visits.sent()).toHaveLength(0);
        },
    );

    test.each(
        positions.flatMap((position) =>
            edits.map((edit) => ({ ...position, ...edit })),
        ),
    )(
        '「$positionLabel」で「$heading」の「変更する」を押すと、その向きと今の位置・set・新しいラベルが 1 回だけ送られ、成功するとモーダルが閉じる',
        async ({ selected, heading, relationship }) => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            const { rerender } = render(
                <RelationshipMapShow
                    {...makeRelatedMapShowProps({ selected })}
                />,
            );

            await openEditDialog(user, { heading, relationship });
            await user.clear(labelInput(heading));
            await user.type(labelInput(heading), '相棒');
            await user.click(button(heading, '変更する'));

            expect(visits.sent()).toEqual([
                {
                    url: changesPath,
                    method: 'post',
                    data: {
                        position: selected.position,
                        type: 'set',
                        source: relationship.sourcePublicId,
                        target: relationship.targetPublicId,
                        label: '相棒',
                    },
                },
            ]);

            // Inertia は、新しい props を渡してから onSuccess を呼ぶ
            rerender(
                <RelationshipMapShow
                    {...makeRelatedMapShowProps({
                        selected,
                        relationships: [trust, loyalty, conflict].map(
                            (current) =>
                                current === relationship
                                    ? {
                                          ...current,
                                          label: '相棒',
                                          changedHere: true,
                                      }
                                    : current,
                        ),
                    })}
                />,
            );
            await visits.succeed();

            await expectNoDialog();
        },
    );

    test('変更がエラーなら、入力を残したままエラーが出る', async () => {
        const visits = controlRouterVisits();
        const user = userEvent.setup();
        const [{ heading }] = edits;
        render(<RelationshipMapShow {...makeRelatedMapShowProps()} />);

        await openEditDialog(user, edits[0]);
        await user.clear(labelInput(heading));
        await user.click(button(heading, '変更する'));
        await visits.fail({ label: '関係を入力してください' });

        expect(labelInput(heading)).toHaveValue('');
        expect(labelInput(heading)).toHaveAccessibleDescription(
            '関係を入力してください',
        );
    });

    test.each(
        positions.flatMap((position) =>
            edits.map((edit) => ({ ...position, ...edit })),
        ),
    )(
        '「$positionLabel」で「$heading」の「ここで関係を終える」を押すと、確認なしで、その向きと今の位置・end が 1 回だけ送られ、成功するとモーダルが閉じる',
        async ({ selected, heading, relationship }) => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            const { rerender } = render(
                <RelationshipMapShow
                    {...makeRelatedMapShowProps({ selected })}
                />,
            );

            await openEditDialog(user, { heading, relationship });
            await user.click(button(heading, 'ここで関係を終える'));

            // end のときに label を送るかどうかは、合意した振る舞いに無い
            expect(visits.sent()).toEqual([
                {
                    url: changesPath,
                    method: 'post',
                    data: expect.objectContaining({
                        position: selected.position,
                        type: 'end',
                        source: relationship.sourcePublicId,
                        target: relationship.targetPublicId,
                    }),
                },
            ]);

            // Inertia は、新しい props を渡してから onSuccess を呼ぶ
            rerender(
                <RelationshipMapShow
                    {...makeRelatedMapShowProps({
                        selected,
                        relationships: [trust, loyalty, conflict].filter(
                            (current) => current !== relationship,
                        ),
                    })}
                />,
            );
            await visits.succeed();

            await expectNoDialog();
        },
    );

    test.each(['変更する', 'ここで関係を終える'])(
        '「%s」の送信中は、重ねて押しても送信は 1 回だけで、どの操作でもモーダルは閉じない',
        async (action) => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            const [{ heading }] = edits;
            render(<RelationshipMapShow {...makeRelatedMapShowProps()} />);

            await openEditDialog(user, edits[0]);
            await user.type(labelInput(heading), '関係');
            await user.click(button(heading, action));
            await user.click(button(heading, action));

            for (const { close } of closeWays) {
                await close(user, heading);

                expect(dialog(heading)).toBeVisible();
            }

            expect(visits.sent()).toHaveLength(1);
        },
    );
});

describe('関係の記録を消す', () => {
    test.each([
        { change: trustChange, name: '「桃太郎 → 犬「信頼」」の記録を消す' },
        { change: rivalryEnd, name: '「猿 → 犬 の関係が終わる」の記録を消す' },
    ])(
        '$name を押すと、確認なしで、その記録の DELETE が送られ、送信中に重ねて押しても 1 回だけ',
        async ({ change, name }) => {
            const visits = controlRouterVisits();
            const user = userEvent.setup();
            render(<RelationshipMapShow {...makeRelatedMapShowProps()} />);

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
