import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import {
    expectStoryNavPosition,
    expectStoryPageTabOrder,
} from '@/test/helpers/story-page-layout';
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

function rows(canvasElement: HTMLElement) {
    return within(
        within(canvasElement).getByRole('list', { name: '舞台' }),
    ).getAllByRole('listitem');
}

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
    play: async ({ args, canvasElement }) => {
        await expectStoryNavPosition(canvasElement);
        await expectStoryPageTabOrder(canvasElement, '作品一覧に戻る');

        const canvas = within(canvasElement);

        await expect(
            canvas.getByRole('heading', { level: 1, name: '舞台' }),
        ).toBeVisible();
        await expect(canvas.getByText(args.storyTitle)).toBeVisible();
        await expect(
            canvas.getByRole('link', { name: '作品一覧に戻る' }),
        ).toHaveAttribute('href', args.storiesHref);
        await expect(
            canvas.getByRole('link', { name: '舞台を登録' }),
        ).toHaveAttribute('href', args.createHref);
        await expect(
            within(canvas.getByRole('navigation', { name: '作品内ナビ' }))
                .getAllByRole('link')
                .map((link) => link.getAttribute('href')),
        ).toEqual(args.navItems.map((item) => item.href));

        const items = rows(canvasElement);

        await expect(items).toHaveLength(args.locations.length);
        for (const [i, location] of args.locations.entries()) {
            const link = within(items[i]).getByRole('link', {
                name: location.name,
            });
            const excerpt = items[i].querySelector('p');

            await expect(link).toHaveAttribute(
                'href',
                args.editHref(location.publicId),
            );
            await expect(excerpt?.textContent ?? null).toBe(
                location.descriptionExcerpt,
            );

            const row = items[i].getBoundingClientRect();

            await expect(
                document.elementFromPoint(row.right - 8, row.bottom - 8),
            ).toBe(link);
        }
    },
};

export const Empty: Story = {
    args: {
        locations: [],
    },
    play: async ({ args, canvasElement }) => {
        const canvas = within(canvasElement);

        await expect(canvas.getByText('舞台がありません')).toBeVisible();
        await expect(
            canvas.queryByRole('list', { name: '舞台' }),
        ).not.toBeInTheDocument();
        await expect(
            canvas.getByRole('link', { name: '舞台を登録' }),
        ).toHaveAttribute('href', args.createHref);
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
    play: async ({ args, canvasElement }) => {
        await expectStoryNavPosition(canvasElement);

        const canvas = within(canvasElement);

        await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(
            canvasElement.clientWidth,
        );
        for (const text of [
            args.storyTitle,
            ...args.locations.map((location) => location.name),
        ]) {
            const element = canvas.getByText(text);

            await expect(element.scrollWidth).toBeLessThanOrEqual(
                element.clientWidth,
            );
        }

        for (const item of rows(canvasElement)) {
            const excerpt = item.querySelector('p') as HTMLElement;
            const lineHeight = Number.parseFloat(
                getComputedStyle(excerpt).lineHeight,
            );

            await expect(excerpt.scrollHeight).toBeGreaterThan(
                excerpt.clientHeight,
            );
            await expect(
                excerpt.getBoundingClientRect().height,
            ).toBeLessThanOrEqual(lineHeight * 2 + 1);
        }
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
    play: async ({ canvasElement }) => {
        await expectStoryNavPosition(canvasElement);

        await expect(rows(canvasElement)).toHaveLength(30);
    },
};
