import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { StructureUnitFormDialog } from '.';

const meta = {
    title: 'Structure/StructureUnitFormDialog',
    component: StructureUnitFormDialog,
    args: {
        open: true,
        target: { unit: 'line' },
        summary: '',
        detail: '',
        onSummaryChange: fn(),
        onDetailChange: fn(),
        errors: {},
        processing: false,
        onSubmit: fn(),
        onClose: fn(),
    },
} satisfies Meta<typeof StructureUnitFormDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Line: Story = {};

export const Sequence: Story = {
    args: { target: { unit: 'sequence', lineSummary: '灯台の街に着く' } },
};

export const Scene: Story = {
    args: { target: { unit: 'scene', sequenceSummary: '街の入口' } },
};

export const LongText: Story = {
    args: {
        target: {
            unit: 'scene',
            sequenceSummary: 'とても長い概要の場面'.repeat(25),
        },
        summary: 'とても長い概要の場面'.repeat(25),
        detail: `${'長い詳細を書いたときの見え方を確かめる文章です。'.repeat(8)}\n\n`
            .repeat(50)
            .trim(),
    },
};

export const RequiredError: Story = {
    args: {
        summary: '　 ',
        errors: { summary: '概要を入力してください' },
    },
};

export const TooLongError: Story = {
    args: {
        summary: 'あ'.repeat(256),
        detail: 'あ'.repeat(10001),
        errors: {
            summary: '概要は255文字以内で入力してください',
            detail: '詳細は10,000文字以内で入力してください',
        },
    },
};

export const Processing: Story = {
    args: { summary: '灯台の街に着く', processing: true },
};
