import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { MotifListPage } from '.';

const meta = {
    title: 'Motif/MotifListPage',
    component: MotifListPage,
    args: {
        storyTitle: '星降る街の記録',
        storiesHref: '/stories',
        navItems: [
            {
                label: 'モチーフ',
                href: '/stories/q7RkZ2mWc9TbX4LpVn8Ys/motifs',
                current: true,
            },
            { label: 'ほかのページ', href: '/other', current: false },
        ],
        onAdd: fn(),
        onSelect: fn(),
    },
} satisfies Meta<typeof MotifListPage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        motifs: [
            { publicId: 'K8vMd3XqTf6RzN1sLb5Yw', name: '星屑' },
            { publicId: 'e2HgPu7JcW9aQx4VoZk0B', name: '消えかけの灯り' },
            { publicId: 'S5nRt1CyEi8DmU6jGf3Lp', name: '余白のある紙' },
        ],
    },
};

export const Empty: Story = {
    args: {
        motifs: [],
    },
};

export const LongText: Story = {
    args: {
        storyTitle: 'あ'.repeat(100),
        motifs: [
            {
                publicId: 'K8vMd3XqTf6RzN1sLb5Yw',
                name: 'とても長い名前の題材'.repeat(10),
            },
            { publicId: 'e2HgPu7JcW9aQx4VoZk0B', name: 'a'.repeat(100) },
        ],
    },
};

export const Many: Story = {
    args: {
        motifs: Array.from({ length: 30 }, (_, i) => ({
            publicId: `K8vMd3XqTf6RzN1sLb5${String(i + 1).padStart(2, '0')}`,
            name: `モチーフ ${i + 1}`,
        })),
    },
};
