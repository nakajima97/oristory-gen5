import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { CharacterDetailPage } from '.';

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

export const Filled: Story = {};

export const NameOnly: Story = {
    args: { values: { ...empty, name: '灯台守' } },
};

export const Create: Story = {
    args: {
        heading: '登場人物の追加',
        submitLabel: '追加',
        values: empty,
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
};

export const RequiredError: Story = {
    args: {
        values: { ...filled, name: '' },
        errors: { name: '名前を入力してください' },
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
};

export const Processing: Story = {
    args: { processing: true },
};
