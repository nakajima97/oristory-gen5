import type { Meta, StoryObj } from '@storybook/react-vite';
import { CharacterListPage } from '.';

const meta = {
    title: 'Character/CharacterListPage',
    component: CharacterListPage,
    args: {
        storyTitle: '星降る街の記録',
        storiesHref: '/stories',
        navItems: [
            {
                label: '登場人物',
                href: '/stories/q7RkZ2mWc9TbX4LpVn8Ys/characters',
                current: true,
            },
            { label: 'ほかのページ', href: '/other', current: false },
        ],
        characterHref: (publicId) =>
            `/stories/q7RkZ2mWc9TbX4LpVn8Ys/characters/${publicId}`,
        createHref: '/stories/q7RkZ2mWc9TbX4LpVn8Ys/characters/create',
    },
} satisfies Meta<typeof CharacterListPage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        characters: [
            {
                publicId: 'C8vKp3TzRw6YnJ1bQx5Lg',
                name: '水瀬 澪',
                ageAndAppearanceExcerpt:
                    '17歳。肩で切りそろえた黒髪で、袖口はいつもインクで汚れている。',
            },
            {
                publicId: 'n2HsDf7XeM9oUa4KiVt0B',
                name: '灯台守',
                ageAndAppearanceExcerpt: null,
            },
            {
                publicId: 'Z5qGm1WjPy8RtE3uLc6Sh',
                name: '久世 朔太郎',
                ageAndAppearanceExcerpt:
                    '60代半ば。背が高く、左足を少し引きずって歩く。星が降った夜から一度も切っていない白髪を、古い革紐でひとつに束ねている。記録所の鍵束を腰に下げていて、歩くたびに小さな音がする。人と話すときは必ず眼鏡を外し、相手の顔をぼんやりとしか見ないようにしている。',
            },
        ],
    },
};

export const Empty: Story = {
    args: {
        characters: [],
    },
};

export const LongText: Story = {
    args: {
        storyTitle: 'あ'.repeat(100),
        characters: [
            {
                publicId: 'C8vKp3TzRw6YnJ1bQx5Lg',
                name: 'とても長い名前の人物'.repeat(10),
                ageAndAppearanceExcerpt: '長い文章の見え方を確かめる文章。'
                    .repeat(20)
                    .slice(0, 300),
            },
            {
                publicId: 'n2HsDf7XeM9oUa4KiVt0B',
                name: 'a'.repeat(100),
                ageAndAppearanceExcerpt: 'a'.repeat(300),
            },
        ],
    },
};

export const Many: Story = {
    args: {
        characters: Array.from({ length: 30 }, (_, i) => ({
            publicId: `C8vKp3TzRw6YnJ1bQx5${String(i + 1).padStart(2, '0')}`,
            name: `登場人物 ${i + 1}`,
            ageAndAppearanceExcerpt: `登場人物 ${i + 1} の年齢・外見`,
        })),
    },
};
