import type { Meta, StoryObj } from '@storybook/react-vite';
import { LocationListPage } from '.';

const meta = {
    title: 'Location/LocationListPage',
    component: LocationListPage,
    args: {
        storyTitle: '星降る街の記録',
        storiesHref: '/stories',
        navItems: [
            {
                label: '舞台',
                href: '/stories/q7RkZ2mWc9TbX4LpVn8Ys/locations',
                current: true,
            },
            { label: 'ほかのページ', href: '/other', current: false },
        ],
        createHref: '/stories/q7RkZ2mWc9TbX4LpVn8Ys/locations/create',
        editHref: (publicId) =>
            `/stories/q7RkZ2mWc9TbX4LpVn8Ys/locations/${publicId}/edit`,
    },
} satisfies Meta<typeof LocationListPage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        locations: [
            {
                publicId: 'H4kTz8NqYb2WvJ6cRx1Pd',
                name: '湖畔の記録所',
                descriptionExcerpt:
                    '湖に沈んだ町の縁に建つ石造りの建物。\n\n一階は閲覧室で、二階に記録係が寝泊まりしている。',
            },
            {
                publicId: 'm3GsLf9XeU7oDa5KiVh0C',
                name: '灯台',
                descriptionExcerpt: null,
            },
            {
                publicId: 'W6pBn1RjQy4ZtE8uMg2Sx',
                name: '夜市',
                descriptionExcerpt:
                    '電気の通る二時間だけ、広場に店が並ぶ。人々は明かりの下で紙やインクを交換し、星が降った夜の話を小声で伝え合う。記録を残すことを許されていない者も、ここでは自分の見たものを語ることができる。二時間が過ぎると明かりは一斉に消え、広場には誰もいなくなる。',
            },
        ],
    },
};

export const Empty: Story = {
    args: {
        locations: [],
    },
};

export const LongText: Story = {
    args: {
        storyTitle: 'あ'.repeat(100),
        locations: [
            {
                publicId: 'H4kTz8NqYb2WvJ6cRx1Pd',
                name: 'とても長い名前の舞台'.repeat(10),
                descriptionExcerpt: '長い説明の見え方を確かめる文章。'
                    .repeat(20)
                    .slice(0, 300),
            },
            {
                publicId: 'm3GsLf9XeU7oDa5KiVh0C',
                name: 'a'.repeat(100),
                descriptionExcerpt: 'a'.repeat(300),
            },
        ],
    },
};

export const Many: Story = {
    args: {
        locations: Array.from({ length: 30 }, (_, i) => ({
            publicId: `H4kTz8NqYb2WvJ6cRx1${String(i + 1).padStart(2, '0')}`,
            name: `舞台 ${i + 1}`,
            descriptionExcerpt: `舞台 ${i + 1} の説明`,
        })),
    },
};
