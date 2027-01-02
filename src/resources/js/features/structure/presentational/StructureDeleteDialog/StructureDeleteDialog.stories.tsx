import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { StructureDeleteDialog } from '.';

const meta = {
    title: 'Structure/StructureDeleteDialog',
    component: StructureDeleteDialog,
    args: {
        open: true,
        unit: 'line',
        summary: '灯台の街に着く',
        sequenceCount: 2,
        sceneCount: 6,
        processing: false,
        onCancel: fn(),
        onConfirm: fn(),
    },
} satisfies Meta<typeof StructureDeleteDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Line: Story = {};

export const LineWithoutScenes: Story = {
    args: { sequenceCount: 1, sceneCount: 0 },
};

export const EmptyLine: Story = {
    args: { sequenceCount: 0, sceneCount: 0 },
};

export const Sequence: Story = {
    args: {
        unit: 'sequence',
        summary: '街の入口',
        sequenceCount: 0,
        sceneCount: 3,
    },
};

export const Scene: Story = {
    args: {
        unit: 'scene',
        summary: '最終列車を降りる',
        sequenceCount: 0,
        sceneCount: 0,
    },
};

export const LongSummary: Story = {
    args: { summary: 'a'.repeat(255) },
};

export const Processing: Story = {
    args: { processing: true },
};
