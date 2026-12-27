import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { MotifFormDialog } from '.';

const create = {
    heading: 'モチーフを追加',
    submitLabel: '追加',
    name: '',
    description: '',
};

const detail = {
    heading: 'モチーフの詳細',
    submitLabel: '保存',
    name: '星屑',
    description:
        '星が降った夜に町へ散った、光る欠片。\n\n失われたものがまだどこかに残っていることを表す。',
    onDelete: fn(),
};

const meta = {
    title: 'Motif/MotifFormDialog',
    component: MotifFormDialog,
    args: {
        ...create,
        open: true,
        onNameChange: fn(),
        onDescriptionChange: fn(),
        errors: {},
        processing: false,
        onSubmit: fn(),
        onClose: fn(),
    },
} satisfies Meta<typeof MotifFormDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Create: Story = {};

export const Detail: Story = {
    args: detail,
};

export const LongText: Story = {
    args: {
        ...detail,
        name: 'とても長い名前の題材'.repeat(10),
        description:
            `${'長い説明を書いたときの見え方を確かめる文章です。'.repeat(8)}\n\n`
                .repeat(50)
                .trim(),
    },
};

export const RequiredError: Story = {
    args: {
        name: '　 ',
        errors: { name: '名前を入力してください' },
    },
};

export const TooLongError: Story = {
    args: {
        ...detail,
        name: 'あ'.repeat(101),
        description: 'あ'.repeat(10001),
        errors: {
            name: '名前は100文字以内で入力してください',
            description: '説明は10,000文字以内で入力してください',
        },
    },
};

export const Processing: Story = {
    args: { ...detail, processing: true },
};
