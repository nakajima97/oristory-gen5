import type { Meta, StoryObj } from '@storybook/react-vite';
import { StoryNav } from '.';

const meta = {
    title: 'Story/StoryNav',
    component: StoryNav,
} satisfies Meta<typeof StoryNav>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        items: [
            { label: 'テーマ', href: '/stories/1/theme', current: false },
            {
                label: '登場人物',
                href: '/stories/1/characters',
                current: true,
            },
            { label: '構成', href: '/stories/1/structure', current: false },
        ],
    },
};

export const Many: Story = {
    args: {
        items: [
            'テーマ',
            'モチーフ',
            '時代背景',
            '舞台',
            '登場人物',
            '用語集',
            '参考文献',
            '構成',
            '相関図',
        ].map((label, i) => ({
            label,
            href: `/stories/1/item-${i + 1}`,
            current: false,
        })),
    },
};

export const Empty: Story = {
    args: {
        items: [],
    },
};
