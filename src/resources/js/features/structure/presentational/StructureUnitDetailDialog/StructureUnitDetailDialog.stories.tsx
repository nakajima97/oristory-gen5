import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { StructureUnitDetailDialog } from '.';

const meta = {
    title: 'Structure/StructureUnitDetailDialog',
    component: StructureUnitDetailDialog,
    args: {
        open: true,
        unit: 'scene',
        ancestorSummaries: ['灯台の街に着く', '街の入口'],
        summary: '最終列車を降りる',
        detail: '駅にはミオのほかに誰もいない。\n遠くに消えた灯台が見える。\n\n駅員の忘れ物の帽子を拾う。',
        onClose: fn(),
    },
} satisfies Meta<typeof StructureUnitDetailDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Scene: Story = {};

export const LineWithoutDetail: Story = {
    args: {
        unit: 'line',
        ancestorSummaries: [],
        summary: '灯台に火がともる',
        detail: null,
    },
};

export const LongText: Story = {
    args: {
        ancestorSummaries: [
            'とても長い概要のライン'.repeat(23),
            'a'.repeat(255),
        ],
        summary: 'とても長い概要の場面'.repeat(25),
        detail: `${'長い詳細を書いたときの見え方を確かめる文章です。'.repeat(8)}\n\n`
            .repeat(50)
            .trim(),
    },
};
