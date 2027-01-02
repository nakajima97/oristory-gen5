import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { StructureUnitDetailDialog } from '.';

const meta = {
    title: 'Structure/StructureUnitDetailDialog',
    component: StructureUnitDetailDialog,
    args: {
        open: true,
        unit: 'scene',
        ancestorSummaries: ['灯台の街に着く', '街の入口'],
        summary: '最終列車を降りる',
        detail: '駅にはミオのほかに誰もいない。\n遠くに消えた灯台が見える。\n\n駅員の忘れ物の帽子を拾う。',
        onClose: fn(),
    },
} satisfies Meta<typeof StructureUnitDetailDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

function dialog(summary: string) {
    return screen.getByRole('dialog', { name: summary });
}

function button(summary: string, name: string) {
    return within(dialog(summary)).getByRole('button', { name });
}

function overlay() {
    const element = document.querySelector('[data-slot="dialog-overlay"]');

    if (!element) {
        throw new Error('モーダルの外側が無い');
    }

    return element;
}

export const Scene: Story = {
    play: async ({ args }) => {
        await waitFor(() => expect(dialog(args.summary)).toBeVisible());

        const content = dialog(args.summary);

        await expect(content).toHaveAccessibleDescription(
            '灯台の街に着く › 街の入口 › シーン',
        );

        // 改行と空行が、そのまま見える
        const detail = within(content).getByText(
            (_, element) => element?.textContent === args.detail,
        );
        await expect(detail.innerText).toBe(args.detail);

        await userEvent.click(button(args.summary, '閉じる'));
        await expect(args.onClose).toHaveBeenCalledTimes(1);

        await userEvent.click(button(args.summary, 'Close'));
        await expect(args.onClose).toHaveBeenCalledTimes(2);

        await userEvent.keyboard('{Escape}');
        await expect(args.onClose).toHaveBeenCalledTimes(3);

        await userEvent.click(overlay());
        await expect(args.onClose).toHaveBeenCalledTimes(4);
    },
};

export const LineWithoutDetail: Story = {
    args: {
        unit: 'line',
        ancestorSummaries: [],
        summary: '灯台に火がともる',
        detail: null,
    },
    play: async ({ args }) => {
        await waitFor(() => expect(dialog(args.summary)).toBeVisible());

        const content = dialog(args.summary);

        await expect(content).toHaveAccessibleDescription('ライン');
        await expect(
            within(content).getByText('詳細は書かれていません'),
        ).toBeVisible();
    },
};

export const LongText: Story = {
    args: {
        ancestorSummaries: [
            'とても長い概要のライン'.repeat(23),
            'a'.repeat(255),
        ],
        summary: 'とても長い概要の場面'.repeat(25),
        detail: `${'長い詳細を書いたときの見え方を確かめる文章です。'.repeat(8)}\n\n`
            .repeat(50)
            .trim(),
    },
    play: async ({ args }) => {
        await waitFor(() => expect(dialog(args.summary)).toBeVisible());

        const content = dialog(args.summary);

        // 折り返して全文を出し、画面に収まらない分はモーダルの中でスクロールする
        for (const element of [
            content,
            ...content.querySelectorAll<HTMLElement>('h2, p'),
        ]) {
            await expect(element.scrollWidth).toBeLessThanOrEqual(
                element.clientWidth,
            );
        }

        await expect(content.offsetHeight).toBeLessThanOrEqual(
            window.innerHeight,
        );
        await expect(content.scrollHeight).toBeGreaterThan(
            content.clientHeight,
        );

        button(args.summary, '閉じる').scrollIntoView();
        await userEvent.click(button(args.summary, '閉じる'));
        await expect(args.onClose).toHaveBeenCalledTimes(1);
    },
};
