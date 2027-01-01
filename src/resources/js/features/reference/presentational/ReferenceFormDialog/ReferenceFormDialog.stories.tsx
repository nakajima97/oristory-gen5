import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { ReferenceFormDialog } from '.';

const detail = {
    heading: '参考文献の詳細',
    submitLabel: '保存',
    title: '灯台守の記録',
    author: '海野 灯、北川 守',
    source: '港町書房、2019年、p.42-58\nhttps://example.com/books/lighthouse',
    memo: '灯台守の一日の流れが詳しい。\n\n「灯守」の見回りの描写に使う。',
    onDelete: fn(),
};

const meta = {
    title: 'Reference/ReferenceFormDialog',
    component: ReferenceFormDialog,
    args: {
        open: true,
        heading: '参考文献を追加',
        submitLabel: '追加',
        title: '',
        author: '',
        source: '',
        memo: '',
        onTitleChange: fn(),
        onAuthorChange: fn(),
        onSourceChange: fn(),
        onMemoChange: fn(),
        errors: {},
        processing: false,
        onSubmit: fn(),
        onClose: fn(),
    },
} satisfies Meta<typeof ReferenceFormDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Create: Story = {};

export const Detail: Story = {
    args: detail,
};

export const LongText: Story = {
    args: {
        ...detail,
        title: 'とても長い題名の資料'.repeat(25),
        author: 'とても長い著者の名前'.repeat(25),
        source: `https://example.com/${'a'.repeat(1900)}`,
        memo: `${'長いメモを書いたときの見え方を確かめる文章です。'.repeat(8)}\n\n`
            .repeat(50)
            .trim(),
    },
};

export const RequiredError: Story = {
    args: {
        title: '　 ',
        errors: { title: 'タイトルを入力してください' },
    },
};

export const TooLongError: Story = {
    args: {
        ...detail,
        title: 'あ'.repeat(256),
        author: 'あ'.repeat(256),
        source: 'あ'.repeat(2001),
        memo: 'あ'.repeat(10001),
        errors: {
            title: 'タイトルは255文字以内で入力してください',
            author: '著者は255文字以内で入力してください',
            source: '出典は2,000文字以内で入力してください',
            memo: 'メモは10,000文字以内で入力してください',
        },
    },
};

export const Processing: Story = {
    args: { ...detail, processing: true },
};
