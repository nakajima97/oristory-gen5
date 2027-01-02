import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import {
    expectStoryNavPosition,
    expectStoryPageTabOrder,
} from '@/test/helpers/story-page-layout';
import { ReferenceListPage, type ReferenceListItem } from '.';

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

function shownText(reference: ReferenceListItem) {
    const source = reference.sourceParts
        .map((part) =>
            part.href === null ? part.text : `${part.text}（新しいタブで開く）`,
        )
        .join('');

    return `${reference.title}${reference.author ?? ''}${source}${reference.memo ?? ''}`;
}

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
    play: async ({ args, canvasElement }) => {
        await expectStoryNavPosition(canvasElement);
        await expectStoryPageTabOrder(canvasElement, '作品一覧に戻る');

        const canvas = within(canvasElement);

        await expect(
            canvas.getByRole('heading', { level: 1, name: '参考文献' }),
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

        const list = within(canvas.getByRole('list', { name: '参考文献' }));
        const titles = list.getAllByRole('button');

        await expect(
            list.getAllByRole('listitem').map((item) => item.textContent),
        ).toEqual(args.references.map(shownText));
        await expect(titles.map((title) => title.textContent)).toEqual(
            args.references.map((reference) => reference.title),
        );

        const link = list.getByRole('link', {
            name: 'https://example.com/meteor/guide （新しいタブで開く）',
        });

        await expect(link).toHaveAttribute(
            'href',
            'https://example.com/meteor/guide',
        );
        await expect(link).toHaveAttribute('target', '_blank');
        await expect(link).toHaveAttribute('rel', 'noopener noreferrer');

        // 行全体に広がるタイトルのボタンより、リンクが手前にある
        link.scrollIntoView({ block: 'center' });
        const { left, top, width, height } = link.getBoundingClientRect();
        await expect(
            link.contains(
                document.elementFromPoint(left + width / 2, top + height / 2),
            ),
        ).toBe(true);

        link.addEventListener('click', (event) => event.preventDefault(), {
            once: true,
        });
        await userEvent.click(link);
        await expect(args.onSelect).not.toHaveBeenCalled();

        for (const [i, reference] of args.references.entries()) {
            await userEvent.click(titles[i]);
            await expect(args.onSelect).toHaveBeenCalledTimes(i + 1);
            await expect(args.onSelect).toHaveBeenLastCalledWith(
                reference.publicId,
            );
        }

        await expect(args.onAdd).not.toHaveBeenCalled();
        await userEvent.click(
            canvas.getByRole('button', { name: '参考文献を追加' }),
        );
        await expect(args.onAdd).toHaveBeenCalledTimes(1);
    },
};

export const Empty: Story = {
    args: {
        references: [],
    },
    play: async ({ args, canvasElement }) => {
        const canvas = within(canvasElement);

        await expect(
            canvas.getByText('まだ参考文献がありません'),
        ).toBeVisible();
        await expect(
            canvas.queryByRole('list', { name: '参考文献' }),
        ).not.toBeInTheDocument();

        await userEvent.click(
            canvas.getByRole('button', { name: '参考文献を追加' }),
        );
        await expect(args.onAdd).toHaveBeenCalledTimes(1);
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
    play: async ({ args, canvasElement }) => {
        await expectStoryNavPosition(canvasElement);

        const canvas = within(canvasElement);
        const items = within(
            canvas.getByRole('list', { name: '参考文献' }),
        ).getAllByRole('listitem');

        await expect(items).toHaveLength(args.references.length);

        // 作品名・タイトル・著者・出典は折り返して全文を出す
        for (const element of [
            canvas.getByText(args.storyTitle),
            ...items.flatMap((item) => [
                ...item.querySelectorAll<HTMLElement>(
                    'div > button, div > span, p:not(:last-child)',
                ),
            ]),
        ]) {
            await expect(element.scrollWidth).toBeLessThanOrEqual(
                element.clientWidth,
            );
            await expect(element.scrollHeight).toBeLessThanOrEqual(
                element.clientHeight,
            );
        }

        // 長い URL は 1 行で省略される
        const link = within(items[1]).getByRole('link');
        const url = link.querySelector('span');

        if (!url) {
            throw new Error('URL が無い');
        }

        await expect(url.scrollWidth).toBeGreaterThan(url.clientWidth);
        await expect(url.clientHeight).toBeLessThanOrEqual(
            Math.ceil(parseFloat(getComputedStyle(url).lineHeight)),
        );

        // メモは 2 行で省略される
        for (const item of items) {
            const memo = item.querySelector('p:last-child');

            if (!memo) {
                throw new Error('メモが無い');
            }

            const lineHeight = parseFloat(getComputedStyle(memo).lineHeight);

            await expect(memo.clientHeight).toBeLessThanOrEqual(
                Math.ceil(lineHeight * 2),
            );
            await expect(memo.scrollHeight).toBeGreaterThan(memo.clientHeight);
            await expect(memo.scrollWidth).toBeLessThanOrEqual(
                memo.clientWidth,
            );
        }

        await expect(canvasElement.scrollWidth).toBeLessThanOrEqual(
            canvasElement.clientWidth,
        );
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
    play: async ({ canvasElement }) => {
        await expectStoryNavPosition(canvasElement);

        const list = within(canvasElement).getByRole('list', {
            name: '参考文献',
        });

        await expect(within(list).getAllByRole('listitem')).toHaveLength(30);
    },
};
