import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { LocationFormPage } from '.';

const meta = {
    title: 'Location/LocationFormPage',
    component: LocationFormPage,
    args: {
        heading: '舞台の登録',
        submitLabel: '登録',
        storyTitle: '星降る街の記録',
        locationsHref: '/stories/q7RkZ2mWc9TbX4LpVn8Ys/locations',
        navItems: [
            {
                label: '舞台',
                href: '/stories/q7RkZ2mWc9TbX4LpVn8Ys/locations',
                current: true,
            },
            { label: 'ほかのページ', href: '/other', current: false },
        ],
        name: '',
        onNameChange: fn(),
        description: '',
        onDescriptionChange: fn(),
        errors: {},
        processing: false,
        onSubmit: fn(),
    },
} satisfies Meta<typeof LocationFormPage>;

export default meta;

type Story = StoryObj<typeof meta>;

const edit = {
    heading: '舞台の編集',
    submitLabel: '保存',
    name: '湖畔の記録所',
    description:
        '湖に沈んだ町の縁に建つ石造りの建物。\n\n一階は閲覧室で、二階に記録係が寝泊まりしている。',
};

export const Create: Story = {};

export const Edit: Story = {
    args: edit,
};

export const LongText: Story = {
    args: {
        ...edit,
        storyTitle: 'あ'.repeat(100),
        name: 'あ'.repeat(100),
        description:
            `${'長い説明を書いたときの見え方を確かめる文章です。'.repeat(8)}\n\n`
                .repeat(50)
                .trim(),
    },
};

export const RequiredError: Story = {
    args: {
        errors: { name: '名前を入力してください' },
    },
};

export const TooLongError: Story = {
    args: {
        ...edit,
        name: 'あ'.repeat(101),
        description: 'あ'.repeat(10001),
        errors: {
            name: '名前は100文字以内で入力してください',
            description: '説明は10,000文字以内で入力してください',
        },
    },
};

export const Processing: Story = {
    args: { ...edit, processing: true },
};
