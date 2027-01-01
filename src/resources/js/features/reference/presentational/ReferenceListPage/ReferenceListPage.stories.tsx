import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { ReferenceListPage } from '.';

const meta = {
    title: 'Reference/ReferenceListPage',
    component: ReferenceListPage,
    args: {
        storyTitle: '星降る街の記録',
        storiesHref: '/stories',
        navItems: [
            {
                label: '参考文献',
                href: '/stories/q7RkZ2mWc9TbX4LpVn8Ys/references',
                current: true,
            },
            { label: 'ほかのページ', href: '/other', current: false },
        ],
        onAdd: fn(),
        onSelect: fn(),
    },
} satisfies Meta<typeof ReferenceListPage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        references: [
            {
                publicId: 'K8vMd3XqTf6RzN1sLb5Yw',
                title: '灯台守の記録',
                author: '海野 灯、北川 守',
                sourceParts: [
                    { text: '港町書房、2019年、p.42-58', href: null },
                ],
                memo: '灯台守の一日の流れが詳しい。\n\n「灯守」の見回りの描写に使う。',
            },
            {
                publicId: 'e2HgPu7JcW9aQx4VoZk0B',
                title: '流星群の観測ガイド',
                author: null,
                sourceParts: [
                    { text: '星空観測の会\n', href: null },
                    {
                        text: 'https://example.com/meteor/guide',
                        href: 'https://example.com/meteor/guide',
                    },
                    { text: '（2026年12月20日閲覧）', href: null },
                ],
                memo: null,
            },
            {
                publicId: 'S5nRt1CyEi8DmU6jGf3Lp',
                title: '港の灯台、来春に無人化',
                author: null,
                sourceParts: [
                    { text: '港町新聞 1988年11月3日 朝刊', href: null },
                ],
                memo: null,
            },
            {
                publicId: 'w4BzYh9LoKs2FpN7dTq6M',
                title: '古い塔の写真集',
                author: null,
                sourceParts: [],
                memo: null,
            },
        ],
    },
};

export const Empty: Story = {
    args: {
        references: [],
    },
};

export const LongText: Story = {
    args: {
        storyTitle: 'あ'.repeat(100),
        references: [
            {
                publicId: 'K8vMd3XqTf6RzN1sLb5Yw',
                title: 'とても長い題名の資料'.repeat(25),
                author: 'とても長い著者の名前'.repeat(25),
                sourceParts: [
                    {
                        text: '長い出典を書いたときの見え方です。'.repeat(10),
                        href: null,
                    },
                ],
                memo: '長いメモを書いたときの見え方を確かめる文章です。'.repeat(
                    20,
                ),
            },
            {
                publicId: 'e2HgPu7JcW9aQx4VoZk0B',
                title: 'a'.repeat(255),
                author: 'a'.repeat(255),
                sourceParts: [
                    {
                        text: `https://example.com/${'a'.repeat(1900)}`,
                        href: `https://example.com/${'a'.repeat(1900)}`,
                    },
                ],
                memo: 'a'.repeat(1000),
            },
        ],
    },
};

export const Many: Story = {
    args: {
        references: Array.from({ length: 30 }, (_, i) => ({
            publicId: `K8vMd3XqTf6RzN1sLb5${String(i + 1).padStart(2, '0')}`,
            title: `参考文献 ${i + 1}`,
            author: `著者 ${i + 1}`,
            sourceParts: [{ text: `出典 ${i + 1}`, href: null }],
            memo: `メモ ${i + 1}`,
        })),
    },
};
