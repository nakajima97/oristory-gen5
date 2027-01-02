import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { EditRelationshipDialog } from '.';

const meta = {
    title: 'RelationshipMap/EditRelationshipDialog',
    component: EditRelationshipDialog,
    args: {
        open: true,
        sourceName: '犬',
        targetName: '猿',
        positionLabel: '力を合わせて戦う',
        currentLabel: '反発',
        label: '反発',
        onLabelChange: fn(),
        errors: {},
        processing: false,
        onSubmit: fn(),
        onEnd: fn(),
        onClose: fn(),
    },
} satisfies Meta<typeof EditRelationshipDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

/** 開いた直後。まだ何も変えていない */
export const Unchanged: Story = {};

export const Changed: Story = {
    args: { label: '信頼' },
};

export const WithError: Story = {
    args: { label: '', errors: { label: '関係を入力してください' } },
};

export const LongText: Story = {
    args: {
        sourceName: 'a'.repeat(255),
        targetName: 'とても長い名前の人物'.repeat(25),
        positionLabel: 'とても長い概要のライン'.repeat(23),
        currentLabel: 'あ'.repeat(255),
        label: 'あ'.repeat(255),
    },
};

export const Processing: Story = {
    args: { label: '信頼', processing: true },
};
