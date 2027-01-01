import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { TermListPage } from '.';

const meta = {
    title: 'Term/TermListPage',
    component: TermListPage,
    args: {
        storyTitle: '星降る街の記録',
        storiesHref: '/stories',
        navItems: [
            {
                label: '用語集',
                href: '/stories/q7RkZ2mWc9TbX4LpVn8Ys/terms',
                current: true,
            },
            { label: 'ほかのページ', href: '/other', current: false },
        ],
        onAdd: fn(),
        onSelect: fn(),
    },
} satisfies Meta<typeof TermListPage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        terms: [
            {
                publicId: 'K8vMd3XqTf6RzN1sLb5Yw',
                name: '灯守',
                reading: 'ひもり',
                description:
                    '街の灯りを絶やさないように見回る人々の組織。\n\n代々、北の塔に暮らしている。',
            },
            {
                publicId: 'e2HgPu7JcW9aQx4VoZk0B',
                name: '北の塔',
                reading: null,
                description: '灯守が暮らす、街でいちばん古い塔。',
            },
            {
                publicId: 'S5nRt1CyEi8DmU6jGf3Lp',
                name: '星読盤',
                reading: 'ほしよみばん',
                description: null,
            },
            {
                publicId: 'w4BzYh9LoKs2FpN7dTq6M',
                name: 'ノクタ',
                reading: null,
                description: null,
            },
        ],
    },
};

export const Empty: Story = {
    args: {
        terms: [],
    },
};

export const LongText: Story = {
    args: {
        storyTitle: 'あ'.repeat(100),
        terms: [
            {
                publicId: 'K8vMd3XqTf6RzN1sLb5Yw',
                name: 'とても長い名前の用語'.repeat(10),
                reading: 'とてもながいよみかた'.repeat(10),
                description:
                    '長い説明を書いたときの見え方を確かめる文章です。'.repeat(
                        20,
                    ),
            },
            {
                publicId: 'e2HgPu7JcW9aQx4VoZk0B',
                name: 'a'.repeat(100),
                reading: 'a'.repeat(100),
                description: 'a'.repeat(1000),
            },
        ],
    },
};

export const Many: Story = {
    args: {
        terms: Array.from({ length: 30 }, (_, i) => ({
            publicId: `K8vMd3XqTf6RzN1sLb5${String(i + 1).padStart(2, '0')}`,
            name: `用語 ${i + 1}`,
            reading: `ようご ${i + 1}`,
            description: `用語 ${i + 1} の説明`,
        })),
    },
};
