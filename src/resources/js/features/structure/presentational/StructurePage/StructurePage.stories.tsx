import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { StructurePage } from '.';

const meta = {
    title: 'Structure/StructurePage',
    component: StructurePage,
    args: {
        storyTitle: '星降る街の記録',
        storiesHref: '/stories',
        navItems: [
            {
                label: '構成',
                href: '/stories/q7RkZ2mWc9TbX4LpVn8Ys/structure',
                current: true,
            },
            { label: 'ほかのページ', href: '/other', current: false },
        ],
        onAddLine: fn(),
        onAddSequence: fn(),
        onAddScene: fn(),
        onSelectLine: fn(),
        onSelectSequence: fn(),
        onSelectScene: fn(),
    },
} satisfies Meta<typeof StructurePage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        lines: [
            {
                publicId: 'L8vMd3XqTf6RzN1sLb5Yw',
                summary: '灯台の街に着く',
                detail: '星が降らなくなった街に、灯守の見習いとしてミオがやって来る。',
                sequences: [
                    {
                        publicId: 'Q2HgPu7JcW9aQx4VoZk0B',
                        summary: '街の入口',
                        detail: null,
                        scenes: [
                            {
                                publicId: 'S5nRt1CyEi8DmU6jGf3Lp',
                                summary: '最終列車を降りる',
                                detail: '駅にはミオのほかに誰もいない。遠くに消えた灯台が見える。',
                            },
                            {
                                publicId: 'S4BzYh9LoKs2FpN7dTq6M',
                                summary: '灯台守と出会う',
                                detail: null,
                            },
                        ],
                    },
                    {
                        publicId: 'Q9LoKs2FpN7dTq6Mw4BzY',
                        summary: '見習いの日々',
                        detail: '灯台の仕事を覚えながら、街の人が星の話を避けることに気づく。',
                        scenes: [
                            {
                                publicId: 'S1CyEi8DmU6jGf3LpS5nR',
                                summary: '星の記録帳を見つける',
                                detail: '最後の頁だけが破り取られている。',
                            },
                        ],
                    },
                ],
            },
            {
                publicId: 'L3XqTf6RzN1sLb5YwK8vM',
                summary: '星が消えた理由を追う',
                detail: null,
                sequences: [
                    {
                        publicId: 'Q7JcW9aQx4VoZk0Be2HgP',
                        summary: '破られた頁を探す',
                        detail: null,
                        scenes: [],
                    },
                ],
            },
            {
                publicId: 'L6RzN1sLb5YwK8vMd3XqT',
                summary: '灯台に火がともる',
                detail: null,
                sequences: [],
            },
        ],
    },
};

export const LinesOnly: Story = {
    args: {
        lines: ['灯台の街に着く', '星が消えた理由を追う'].map((summary, i) => ({
            publicId: `L8vMd3XqTf6RzN1sLb5Y${i}`,
            summary,
            detail: null,
            sequences: [],
        })),
    },
};

export const Empty: Story = {
    args: { lines: [] },
};

export const LongText: Story = {
    args: {
        storyTitle: 'あ'.repeat(100),
        lines: [
            {
                publicId: 'L8vMd3XqTf6RzN1sLb5Yw',
                summary: 'とても長い概要のライン'.repeat(23),
                detail: '長い詳細を書いたときの見え方です。'.repeat(20),
                sequences: [
                    {
                        publicId: 'Q2HgPu7JcW9aQx4VoZk0B',
                        summary: 'とても長い概要の場面'.repeat(25),
                        detail: '長い詳細を書いたときの見え方です。'.repeat(20),
                        scenes: [
                            {
                                publicId: 'S5nRt1CyEi8DmU6jGf3Lp',
                                summary: 'a'.repeat(255),
                                detail: 'a'.repeat(1000),
                            },
                            {
                                publicId: 'S4BzYh9LoKs2FpN7dTq6M',
                                summary: '短い概要',
                                detail: null,
                            },
                        ],
                    },
                ],
            },
        ],
    },
};

export const Many: Story = {
    args: {
        lines: Array.from({ length: 4 }, (_, i) => ({
            publicId: `L8vMd3XqTf6RzN1sLb5Y${i}`,
            summary: `ライン ${i + 1}`,
            detail: `ライン ${i + 1} の詳細`,
            sequences: Array.from({ length: 3 }, (_, j) => ({
                publicId: `Q8vMd3XqTf6RzN1sLb5${i}${j}`,
                summary: `シークエンス ${i + 1}-${j + 1}`,
                detail: null,
                scenes: Array.from({ length: 4 }, (_, k) => ({
                    publicId: `S8vMd3XqTf6RzN1sLb${i}${j}${k}`,
                    summary: `シーン ${i + 1}-${j + 1}-${k + 1}`,
                    detail: null,
                })),
            })),
        })),
    },
};
