import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import {
    expectReadableWidth,
    expectStoryNavPosition,
    expectStoryPageTabOrder,
} from '@/test/helpers/story-page-layout';
import { TermListPage } from '.';

const meta = {
    title: 'Term/TermListPage',
    component: TermListPage,
    args: {
        storyTitle: '星降る街の記録',
        storiesHref: '/stories',
        navItems: [
            {
                label: '用語集',
                href: '/stories/q7RkZ2mWc9TbX4LpVn8Ys/terms',
                current: true,
            },
            { label: 'ほかのページ', href: '/other', current: false },
        ],
        onAdd: fn(),
        onSelect: fn(),
    },
} satisfies Meta<typeof TermListPage>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
    args: {
        terms: [
            {
                publicId: 'K8vMd3XqTf6RzN1sLb5Yw',
                name: '灯守',
                reading: 'ひもり',
                description:
                    '街の灯りを絶やさないように見回る人々の組織。\n\n代々、北の塔に暮らしている。',
            },
            {
                publicId: 'e2HgPu7JcW9aQx4VoZk0B',
                name: '北の塔',
                reading: null,
                description: '灯守が暮らす、街でいちばん古い塔。',
            },
            {
                publicId: 'S5nRt1CyEi8DmU6jGf3Lp',
                name: '星読盤',
                reading: 'ほしよみばん',
                description: null,
            },
            {
                publicId: 'w4BzYh9LoKs2FpN7dTq6M',
                name: 'ノクタ',
                reading: null,
                description: null,
            },
        ],
    },
    play: async ({ args, canvasElement }) => {
        await expectStoryNavPosition(canvasElement);
        await expectStoryPageTabOrder(canvasElement, '作品一覧に戻る');

        const canvas = within(canvasElement);

        await expect(
            canvas.getByRole('heading', { level: 1, name: '用語集' }),
        ).toBeVisible();
        await expect(canvas.getByText(args.storyTitle)).toBeVisible();
        await expect(
            canvas.getByRole('link', { name: '作品一覧に戻る' }),
        ).toHaveAttribute('href', args.storiesHref);
        await expect(
            within(canvas.getByRole('navigation', { name: '作品内ナビ' }))
                .getAllByRole('link')
                .map((link) => link.getAttribute('href')),
        ).toEqual(args.navItems.map((item) => item.href));

        const list = within(canvas.getByRole('list', { name: '用語集' }));
        const names = list.getAllByRole('button');

        await expect(
            list.getAllByRole('listitem').map((item) => item.textContent),
        ).toEqual(
            args.terms.map(
                (term) =>
                    `${term.name}${term.reading ?? ''}${term.description ?? ''}`,
            ),
        );

        await expect(names.map((name) => name.textContent)).toEqual(
            args.terms.map((term) => term.name),
        );

        for (const [i, term] of args.terms.entries()) {
            await userEvent.click(names[i]);
            await expect(args.onSelect).toHaveBeenCalledTimes(i + 1);
            await expect(args.onSelect).toHaveBeenLastCalledWith(term.publicId);
        }

        await expect(args.onAdd).not.toHaveBeenCalled();
        await userEvent.click(
            canvas.getByRole('button', { name: '用語を追加' }),
        );
        await expect(args.onAdd).toHaveBeenCalledTimes(1);
    },
};

export const Empty: Story = {
    args: {
        terms: [],
    },
    play: async ({ args, canvasElement }) => {
        const canvas = within(canvasElement);

        await expect(canvas.getByText('まだ用語がありません')).toBeVisible();
        await expect(
            canvas.queryByRole('list', { name: '用語集' }),
        ).not.toBeInTheDocument();

        await userEvent.click(
            canvas.getByRole('button', { name: '用語を追加' }),
        );
        await expect(args.onAdd).toHaveBeenCalledTimes(1);
    },
};

export const LongText: Story = {
    args: {
        storyTitle: 'あ'.repeat(100),
        terms: [
            {
                publicId: 'K8vMd3XqTf6RzN1sLb5Yw',
                name: 'とても長い名前の用語'.repeat(10),
                reading: 'とてもながいよみかた'.repeat(10),
                description:
                    '長い説明を書いたときの見え方を確かめる文章です。'.repeat(
                        20,
                    ),
            },
            {
                publicId: 'e2HgPu7JcW9aQx4VoZk0B',
                name: 'a'.repeat(100),
                reading: 'a'.repeat(100),
                description: 'a'.repeat(1000),
            },
        ],
    },
    play: async ({ args, canvasElement }) => {
        await expectStoryNavPosition(canvasElement);

        const canvas = within(canvasElement);
        const items = within(
            canvas.getByRole('list', { name: '用語集' }),
        ).getAllByRole('listitem');

        await expect(items).toHaveLength(args.terms.length);

        for (const element of [
            canvas.getByText(args.storyTitle),
            ...items.flatMap((item) => [
                ...item.querySelectorAll<HTMLElement>('button, span'),
            ]),
        ]) {
            await expect(element.scrollWidth).toBeLessThanOrEqual(
                element.clientWidth,
            );
            await expect(element.scrollHeight).toBeLessThanOrEqual(
                element.clientHeight,
            );
        }

        // 説明は 2 行で省略される
        for (const item of items) {
            const description = item.querySelector('p');

            if (!description) {
                throw new Error('説明が無い');
            }

            const lineHeight = parseFloat(
                getComputedStyle(description).lineHeight,
            );

            await expect(description.clientHeight).toBeLessThanOrEqual(
                Math.ceil(lineHeight * 2),
            );
            await expect(description.scrollHeight).toBeGreaterThan(
                description.clientHeight,
            );
            await expect(description.scrollWidth).toBeLessThanOrEqual(
                description.clientWidth,
            );
        }

        await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(
            canvasElement.clientWidth,
        );
    },
};

export const Many: Story = {
    args: {
        terms: Array.from({ length: 30 }, (_, i) => ({
            publicId: `K8vMd3XqTf6RzN1sLb5${String(i + 1).padStart(2, '0')}`,
            name: `用語 ${i + 1}`,
            reading: `ようご ${i + 1}`,
            description: `用語 ${i + 1} の説明`,
        })),
    },
    play: async ({ canvasElement }) => {
        await expectStoryNavPosition(canvasElement);

        const list = within(canvasElement).getByRole('list', {
            name: '用語集',
        });

        await expect(within(list).getAllByRole('listitem')).toHaveLength(30);
    },
};

export const WideScreen: Story = {
    args: Default.args,
    globals: { viewport: { value: 'wide' } },
    play: async ({ args, canvasElement }) => {
        const list = within(canvasElement).getByRole('list', {
            name: '用語集',
        });

        await expectStoryNavPosition(canvasElement);
        await expect(within(list).getAllByRole('listitem')).toHaveLength(
            args.terms.length,
        );
        await expectReadableWidth(list);
    },
};
