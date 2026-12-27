import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { EraPage } from '.';

const meta = {
    title: 'Era/EraPage',
    component: EraPage,
    args: {
        storyTitle: '星降る街の記録',
        storiesHref: '/stories',
        navItems: [
            {
                label: '作品詳細',
                href: '/stories/q7RkZ2mWc9TbX4LpVn8Ys',
                current: false,
            },
            {
                label: 'テーマ',
                href: '/stories/q7RkZ2mWc9TbX4LpVn8Ys/theme',
                current: false,
            },
            {
                label: '時代背景',
                href: '/stories/q7RkZ2mWc9TbX4LpVn8Ys/era',
                current: true,
            },
        ],
        description: '',
        onDescriptionChange: fn(),
        errors: {},
        processing: false,
        onSubmit: fn(),
    },
} satisfies Meta<typeof EraPage>;

export default meta;

type Story = StoryObj<typeof meta>;

const filled = {
    description:
        '星が降った夜から三十年。町の半分は湖になり、残った半分に人々が肩を寄せて暮らしている。\n\n電気は夜の二時間だけ通る。紙は貴重で、記録を残す仕事は町に認められた者だけに許されている。',
};

export const Empty: Story = {};

export const Filled: Story = {
    args: filled,
};

export const LongText: Story = {
    args: {
        storyTitle: 'あ'.repeat(100),
        description:
            `${'長い説明を書いたときの見え方を確かめる文章です。'.repeat(8)}\n\n`
                .repeat(50)
                .trim(),
    },
};

export const TooLongError: Story = {
    args: {
        description: 'あ'.repeat(10001),
        errors: {
            description: '説明は10,000文字以内で入力してください',
        },
    },
};

export const Processing: Story = {
    args: { ...filled, processing: true },
};
