import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import {
    expectStoryNavPosition,
    expectStoryPageTabOrder,
} from '@/test/helpers/story-page-layout';
import { CharacterDetailPage, type CharacterField } from '.';

const filled = {
    name: '水瀬 澪',
    ageAndAppearance:
        '17歳。肩で切りそろえた黒髪で、袖口はいつもインクで汚れている。',
    personality:
        '物静かで観察好き。納得できないことがあると、黙ったまま一人で調べ始める。',
    goal: '星が降った夜に、町で何が起きたのかを書き残す。',
    motivation: '姉が最後に残した記録だけが、途中で途切れているから。',
    flaw: '人に頼れない。間違いを指摘されると、意地になって引き返せなくなる。',
    secret: '姉の記録の最後の一枚を、自分で破り捨てている。',
    backstory:
        '湖に沈んだ町の生まれ。\n\n十歳の夜に姉とはぐれ、記録所の久世に引き取られた。',
    speechStyle: '短く言い切る。年上には敬語だが、慌てると崩れる。',
    memo: '久世との会話では、姉の話題を自分から避ける。',
};

const empty = {
    name: '',
    ageAndAppearance: '',
    personality: '',
    goal: '',
    motivation: '',
    flaw: '',
    secret: '',
    backstory: '',
    speechStyle: '',
    memo: '',
};

const labels: Record<CharacterField, string> = {
    name: '名前',
    ageAndAppearance: '年齢・外見',
    personality: '性格',
    goal: '目的',
    motivation: '動機',
    flaw: '欠点・弱点',
    secret: '秘密',
    backstory: '背景・過去',
    speechStyle: '口調',
    memo: '自由メモ',
};

const fields = Object.keys(labels) as CharacterField[];

function input(canvasElement: HTMLElement, field: CharacterField) {
    return within(canvasElement).getByRole('textbox', { name: labels[field] });
}

async function expectValues(
    canvasElement: HTMLElement,
    values: Record<CharacterField, string>,
) {
    for (const field of fields) {
        await expect(input(canvasElement, field)).toHaveValue(values[field]);
    }
}

/** エラーのある欄だけに、その欄のすぐ下に見えるメッセージが付く */
async function expectErrors(
    canvasElement: HTMLElement,
    errors: Partial<Record<CharacterField, string>>,
) {
    for (const field of fields) {
        const target = input(canvasElement, field);
        const message = errors[field];

        if (message === undefined) {
            await expect(target).not.toHaveAttribute('aria-invalid');
            continue;
        }

        const error = within(canvasElement).getByText(message);

        await expect(target).toHaveAttribute('aria-invalid', 'true');
        await expect(target).toHaveAccessibleDescription(
            expect.stringContaining(message),
        );
        await expect(error).toBeVisible();
        await expect(error.getBoundingClientRect().top).toBeGreaterThanOrEqual(
            target.getBoundingClientRect().bottom,
        );
    }
}

const meta = {
    title: 'Character/CharacterDetailPage',
    component: CharacterDetailPage,
    args: {
        heading: '登場人物の詳細',
        submitLabel: '保存',
        storyTitle: '星降る街の記録',
        charactersHref: '/stories/q7RkZ2mWc9TbX4LpVn8Ys/characters',
        navItems: [
            {
                label: '登場人物',
                href: '/stories/q7RkZ2mWc9TbX4LpVn8Ys/characters',
                current: true,
            },
            { label: 'ほかのページ', href: '/other', current: false },
        ],
        values: filled,
        onValueChange: fn(),
        errors: {},
        processing: false,
        onSubmit: fn(),
    },
} satisfies Meta<typeof CharacterDetailPage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Filled: Story = {
    play: async ({ args, canvasElement }) => {
        await expectStoryNavPosition(canvasElement);
        await expectStoryPageTabOrder(canvasElement, '登場人物一覧に戻る');

        const canvas = within(canvasElement);

        await expect(
            canvas.getByRole('heading', { level: 1, name: '登場人物の詳細' }),
        ).toBeVisible();
        await expect(canvas.getByText(args.storyTitle)).toBeVisible();
        await expect(
            canvas.getByRole('link', { name: '登場人物一覧に戻る' }),
        ).toHaveAttribute('href', args.charactersHref);
        await expect(
            within(canvas.getByRole('navigation', { name: '作品内ナビ' }))
                .getAllByRole('link')
                .map((link) => link.getAttribute('href')),
        ).toEqual(args.navItems.map((item) => item.href));
        await expect(
            canvas.getAllByRole('textbox').map((box) => box.id),
        ).toEqual(fields.map((field) => input(canvasElement, field).id));
        await expectValues(canvasElement, args.values);
        await expectErrors(canvasElement, {});

        await userEvent.click(canvas.getByRole('button', { name: '保存' }));
        await expect(args.onSubmit).toHaveBeenCalledTimes(1);

        await userEvent.type(input(canvasElement, 'name'), '{Enter}');
        await expect(args.onSubmit).toHaveBeenCalledTimes(2);
    },
};

export const NameOnly: Story = {
    args: { values: { ...empty, name: '灯台守' } },
    play: async ({ args, canvasElement }) => {
        await expectValues(canvasElement, args.values);
    },
};

export const Create: Story = {
    args: {
        heading: '登場人物の追加',
        submitLabel: '追加',
        values: empty,
    },
    play: async ({ args, canvasElement }) => {
        await expectStoryNavPosition(canvasElement);
        await expectStoryPageTabOrder(canvasElement, '登場人物一覧に戻る');

        const canvas = within(canvasElement);

        await expect(
            canvas.getByRole('heading', { level: 1, name: '登場人物の追加' }),
        ).toBeVisible();
        await expectValues(canvasElement, empty);
        await expectErrors(canvasElement, {});
        await expect(input(canvasElement, 'goal')).toHaveAccessibleDescription(
            '何を求めているか',
        );
        await expect(
            input(canvasElement, 'motivation'),
        ).toHaveAccessibleDescription('なぜそれを求めるか');

        for (const field of fields) {
            const target = input(canvasElement, field);

            await expect(target).not.toHaveAttribute('maxlength');

            if (field === 'name') {
                await expect(target).toBeRequired();
            } else {
                await expect(target).not.toBeRequired();
            }

            await userEvent.type(target, 'あ');
            await expect(args.onValueChange).toHaveBeenLastCalledWith(
                field,
                'あ',
            );

            if (field !== 'name') {
                await userEvent.type(target, '{Enter}');
                await expect(args.onValueChange).toHaveBeenLastCalledWith(
                    field,
                    '\n',
                );
            }
        }

        await expect(args.onSubmit).not.toHaveBeenCalled();

        await userEvent.click(canvas.getByRole('button', { name: '追加' }));
        await expect(args.onSubmit).toHaveBeenCalledTimes(1);
    },
};

export const LongText: Story = {
    args: {
        storyTitle: 'あ'.repeat(100),
        values: {
            ...filled,
            name: 'あ'.repeat(100),
            personality: 'a'.repeat(1000),
            backstory:
                `${'長い文章を書いたときの見え方を確かめる文章です。'.repeat(8)}\n\n`
                    .repeat(50)
                    .trim(),
        },
    },
    play: async ({ args, canvasElement }) => {
        await expectStoryNavPosition(canvasElement);

        const canvas = within(canvasElement);
        const title = canvas.getByText(args.storyTitle);
        const backstory = input(canvasElement, 'backstory');

        await expect(title.scrollWidth).toBeLessThanOrEqual(title.clientWidth);
        await expect(title.scrollHeight).toBeLessThanOrEqual(
            title.clientHeight,
        );
        await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(
            canvasElement.clientWidth,
        );

        await expect(backstory.getBoundingClientRect().height).toBeCloseTo(
            window.innerHeight * 0.4,
            0,
        );
        await expect(backstory.scrollHeight).toBeGreaterThan(
            backstory.clientHeight,
        );

        const submit = canvas
            .getByRole('button', { name: '保存' })
            .getBoundingClientRect();

        await expect(submit.top).toBeGreaterThanOrEqual(0);
        await expect(submit.bottom).toBeLessThanOrEqual(window.innerHeight);
    },
};

export const RequiredError: Story = {
    args: {
        values: { ...filled, name: '' },
        errors: { name: '名前を入力してください' },
    },
    play: async ({ args, canvasElement }) => {
        await expectErrors(canvasElement, args.errors);
    },
};

export const TooLongError: Story = {
    args: {
        values: {
            ...filled,
            name: 'あ'.repeat(101),
            goal: 'あ'.repeat(10001),
            memo: 'あ'.repeat(10001),
        },
        errors: {
            name: '名前は100文字以内で入力してください',
            goal: '目的は10,000文字以内で入力してください',
            memo: '自由メモは10,000文字以内で入力してください',
        },
    },
    play: async ({ args, canvasElement }) => {
        await expectValues(canvasElement, args.values);
        await expectErrors(canvasElement, args.errors);
    },
};

export const Processing: Story = {
    args: { processing: true },
    play: async ({ args, canvasElement }) => {
        await expect(
            within(canvasElement).getByRole('button', { name: '保存' }),
        ).toBeDisabled();

        await userEvent.type(input(canvasElement, 'name'), '{Enter}');
        await expect(args.onSubmit).not.toHaveBeenCalled();
    },
};
