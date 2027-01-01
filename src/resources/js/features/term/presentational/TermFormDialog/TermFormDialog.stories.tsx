import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { TermFormDialog } from '.';

const detail = {
    heading: '用語の詳細',
    submitLabel: '保存',
    name: '灯守',
    reading: 'ひもり',
    description:
        '街の灯りを絶やさないように見回る人々の組織。\n\n代々、北の塔に暮らしている。',
    onDelete: fn(),
};

const meta = {
    title: 'Term/TermFormDialog',
    component: TermFormDialog,
    args: {
        open: true,
        heading: '用語を追加',
        submitLabel: '追加',
        name: '',
        reading: '',
        description: '',
        onNameChange: fn(),
        onReadingChange: fn(),
        onDescriptionChange: fn(),
        errors: {},
        processing: false,
        onSubmit: fn(),
        onClose: fn(),
    },
} satisfies Meta<typeof TermFormDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Create: Story = {};

export const Detail: Story = {
    args: detail,
};

export const LongText: Story = {
    args: {
        ...detail,
        name: 'とても長い名前の用語'.repeat(10),
        reading: 'とてもながいよみかた'.repeat(10),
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
        reading: 'あ'.repeat(101),
        description: 'あ'.repeat(10001),
        errors: {
            name: '名前は100文字以内で入力してください',
            reading: '読みは100文字以内で入力してください',
            description: '説明は10,000文字以内で入力してください',
        },
    },
};

export const Processing: Story = {
    args: { ...detail, processing: true },
};
