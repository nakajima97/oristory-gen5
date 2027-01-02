import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { StructureUnitFormDialog } from '.';

const meta = {
    title: 'Structure/StructureUnitFormDialog',
    component: StructureUnitFormDialog,
    args: {
        open: true,
        target: { action: 'add', unit: 'line' },
        summary: '',
        detail: '',
        onSummaryChange: fn(),
        onDetailChange: fn(),
        errors: {},
        processing: false,
        onSubmit: fn(),
        onClose: fn(),
    },
} satisfies Meta<typeof StructureUnitFormDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

function dialog(heading: string) {
    return screen.getByRole('dialog', { name: heading });
}

function button(heading: string, name: string) {
    return within(dialog(heading)).getByRole('button', { name });
}

function fields(heading: string) {
    const field = (name: string) =>
        within(dialog(heading)).getByRole('textbox', { name });

    return { summary: field('概要'), detail: field('詳細') };
}

function overlay() {
    const element = document.querySelector('[data-slot="dialog-overlay"]');

    if (!element) {
        throw new Error('モーダルの外側が無い');
    }

    return element;
}

async function expectLongTextToFit(heading: string) {
    await waitFor(() => expect(dialog(heading)).toBeVisible());

    const content = dialog(heading);
    const { detail } = fields(heading);

    await expect(content.scrollWidth).toBeLessThanOrEqual(content.clientWidth);
    await expect(content.offsetHeight).toBeLessThanOrEqual(window.innerHeight);

    // 属する単位の長い概要は、3 行で省略される
    const description = content.querySelector<HTMLElement>(
        '[data-slot="dialog-description"]',
    );

    if (!description) {
        throw new Error('属する単位の説明が無い');
    }

    await expect(description.clientHeight).toBeLessThanOrEqual(
        Math.ceil(parseFloat(getComputedStyle(description).lineHeight) * 3),
    );
    await expect(description.scrollHeight).toBeGreaterThan(
        description.clientHeight,
    );

    await expect(detail.offsetHeight).toBeLessThanOrEqual(
        Math.ceil(window.innerHeight * 0.4),
    );
    await expect(detail.scrollHeight).toBeGreaterThan(detail.clientHeight);
}

export const Line: Story = {
    play: async ({ args }) => {
        const heading = 'ラインを追加';

        await waitFor(() => expect(dialog(heading)).toBeVisible());
        await expect(dialog(heading)).toHaveAccessibleDescription(
            '構成の最後に追加します。',
        );
        await expect(
            within(dialog(heading)).queryByRole('button', { name: '削除' }),
        ).not.toBeInTheDocument();

        const { summary, detail } = fields(heading);

        for (const field of [summary, detail]) {
            await expect(field).toHaveValue('');
            await expect(field).not.toHaveAttribute('aria-invalid');
            await expect(field).not.toHaveAttribute('maxlength');
        }

        await waitFor(() => expect(summary).toHaveFocus());
        await expect(summary).toBeRequired();
        await expect(detail).not.toBeRequired();

        for (const { field, onChange } of [
            { field: summary, onChange: args.onSummaryChange },
            { field: detail, onChange: args.onDetailChange },
        ]) {
            await userEvent.type(field, 'あ');
            await expect(onChange).toHaveBeenCalledTimes(1);
            await expect(onChange).toHaveBeenLastCalledWith('あ');
        }

        await userEvent.type(detail, '{Enter}');
        await expect(args.onDetailChange).toHaveBeenLastCalledWith('\n');
        await expect(args.onSubmit).not.toHaveBeenCalled();

        await userEvent.click(button(heading, '追加'));
        await expect(args.onSubmit).toHaveBeenCalledTimes(1);

        await userEvent.type(summary, '{Enter}');
        await expect(args.onSubmit).toHaveBeenCalledTimes(2);
        await expect(args.onClose).not.toHaveBeenCalled();

        await userEvent.click(button(heading, 'キャンセル'));
        await expect(args.onClose).toHaveBeenCalledTimes(1);

        await userEvent.click(button(heading, 'Close'));
        await expect(args.onClose).toHaveBeenCalledTimes(2);

        await userEvent.keyboard('{Escape}');
        await expect(args.onClose).toHaveBeenCalledTimes(3);

        await userEvent.click(overlay());
        await expect(args.onClose).toHaveBeenCalledTimes(4);
        await expect(args.onSubmit).toHaveBeenCalledTimes(2);
    },
};

export const Sequence: Story = {
    args: {
        target: {
            action: 'add',
            unit: 'sequence',
            lineSummary: '灯台の街に着く',
        },
    },
    play: async () => {
        await waitFor(() => expect(dialog('シークエンスを追加')).toBeVisible());
        await expect(dialog('シークエンスを追加')).toHaveAccessibleDescription(
            'ライン「灯台の街に着く」の最後に追加します。',
        );
    },
};

export const Scene: Story = {
    args: {
        target: { action: 'add', unit: 'scene', sequenceSummary: '街の入口' },
    },
    play: async () => {
        await waitFor(() => expect(dialog('シーンを追加')).toBeVisible());
        await expect(dialog('シーンを追加')).toHaveAccessibleDescription(
            'シークエンス「街の入口」の最後に追加します。',
        );
    },
};

export const EditLine: Story = {
    args: {
        target: { action: 'edit', unit: 'line' },
        summary: '灯台の街に着く',
        detail: '星が降らなくなった街に、\n灯守の見習いとしてミオがやって来る。',
        onDelete: fn(),
    },
    play: async ({ args }) => {
        const heading = 'ラインを編集';

        await waitFor(() => expect(dialog(heading)).toBeVisible());
        await expect(dialog(heading)).not.toHaveAccessibleDescription();

        const { summary, detail } = fields(heading);

        await expect(summary).toHaveValue(args.summary);
        await expect(detail).toHaveValue(args.detail);

        await userEvent.click(button(heading, '削除'));
        await expect(args.onDelete).toHaveBeenCalledTimes(1);
        await expect(args.onSubmit).not.toHaveBeenCalled();

        await userEvent.click(button(heading, '保存'));
        await expect(args.onSubmit).toHaveBeenCalledTimes(1);

        await userEvent.type(summary, '{Enter}');
        await expect(args.onSubmit).toHaveBeenCalledTimes(2);
        await expect(args.onClose).not.toHaveBeenCalled();

        await userEvent.click(button(heading, 'キャンセル'));
        await expect(args.onClose).toHaveBeenCalledTimes(1);
        await expect(args.onDelete).toHaveBeenCalledTimes(1);
    },
};

export const EditSequence: Story = {
    args: {
        target: {
            action: 'edit',
            unit: 'sequence',
            lineSummary: '灯台の街に着く',
        },
        summary: '街の入口',
        detail: '',
        onDelete: fn(),
    },
    play: async ({ args }) => {
        const heading = 'シークエンスを編集';

        await waitFor(() => expect(dialog(heading)).toBeVisible());
        await expect(dialog(heading)).toHaveAccessibleDescription(
            '灯台の街に着く',
        );
        await expect(fields(heading).summary).toHaveValue(args.summary);
        await expect(fields(heading).detail).toHaveValue(args.detail);
        await expect(button(heading, '保存')).toBeEnabled();
        await expect(button(heading, '削除')).toBeEnabled();
    },
};

export const EditScene: Story = {
    args: {
        target: {
            action: 'edit',
            unit: 'scene',
            lineSummary: '灯台の街に着く',
            sequenceSummary: '街の入口',
        },
        summary: '最終列車を降りる',
        detail: '駅にはミオのほかに誰もいない。\n遠くに消えた灯台が見える。\n\n駅員の忘れ物の帽子を拾う。',
        onDelete: fn(),
    },
    play: async ({ args }) => {
        const heading = 'シーンを編集';

        await waitFor(() => expect(dialog(heading)).toBeVisible());
        await expect(dialog(heading)).toHaveAccessibleDescription(
            '灯台の街に着く › 街の入口',
        );
        await expect(fields(heading).summary).toHaveValue(args.summary);
        await expect(fields(heading).detail).toHaveValue(args.detail);
        await expect(button(heading, '保存')).toBeEnabled();
        await expect(button(heading, '削除')).toBeEnabled();
    },
};

export const EditLongText: Story = {
    args: {
        target: {
            action: 'edit',
            unit: 'scene',
            lineSummary: 'とても長い概要のライン'.repeat(23),
            sequenceSummary: 'a'.repeat(255),
        },
        summary: 'とても長い概要の場面'.repeat(25),
        detail: `${'長い詳細を書いたときの見え方を確かめる文章です。'.repeat(8)}\n\n`
            .repeat(50)
            .trim(),
        onDelete: fn(),
    },
    play: async () => {
        await expectLongTextToFit('シーンを編集');
    },
};

export const EditProcessing: Story = {
    args: {
        target: { action: 'edit', unit: 'line' },
        summary: '灯台の街に着く',
        processing: true,
        onDelete: fn(),
    },
    play: async ({ args }) => {
        const heading = 'ラインを編集';

        await waitFor(() => expect(dialog(heading)).toBeVisible());

        for (const label of ['保存', 'キャンセル', '削除']) {
            await expect(button(heading, label)).toBeDisabled();
        }

        await userEvent.type(fields(heading).summary, '{Enter}');
        await expect(args.onSubmit).not.toHaveBeenCalled();

        await userEvent.click(button(heading, 'Close'));
        await userEvent.keyboard('{Escape}');
        await userEvent.click(overlay());
        await expect(args.onClose).not.toHaveBeenCalled();
    },
};

export const LongText: Story = {
    args: {
        target: {
            action: 'add',
            unit: 'scene',
            sequenceSummary: 'とても長い概要の場面'.repeat(25),
        },
        summary: 'とても長い概要の場面'.repeat(25),
        detail: `${'長い詳細を書いたときの見え方を確かめる文章です。'.repeat(8)}\n\n`
            .repeat(50)
            .trim(),
    },
    play: async () => {
        await expectLongTextToFit('シーンを追加');
    },
};

export const RequiredError: Story = {
    args: {
        summary: '　 ',
        errors: { summary: '概要を入力してください' },
    },
    play: async ({ args }) => {
        await waitFor(() => expect(dialog('ラインを追加')).toBeVisible());

        const { summary, detail } = fields('ラインを追加');

        await expect(summary).toHaveValue(args.summary);
        await expect(summary).toHaveAttribute('aria-invalid', 'true');
        await expect(summary).toHaveAccessibleDescription(
            '概要を入力してください',
        );
        await expect(detail).not.toHaveAttribute('aria-invalid');
    },
};

export const TooLongError: Story = {
    args: {
        summary: 'あ'.repeat(256),
        detail: 'あ'.repeat(10001),
        errors: {
            summary: '概要は255文字以内で入力してください',
            detail: '詳細は10,000文字以内で入力してください',
        },
    },
    play: async ({ args }) => {
        await waitFor(() => expect(dialog('ラインを追加')).toBeVisible());

        const { summary, detail } = fields('ラインを追加');

        for (const { field, value, description } of [
            {
                field: summary,
                value: args.summary,
                description: '概要は255文字以内で入力してください',
            },
            {
                field: detail,
                value: args.detail,
                description: '詳細は10,000文字以内で入力してください',
            },
        ]) {
            await expect(field).toHaveValue(value);
            await expect(field).toHaveAttribute('aria-invalid', 'true');
            await expect(field).toHaveAccessibleDescription(description);
        }
    },
};

export const Processing: Story = {
    args: { summary: '灯台の街に着く', processing: true },
    play: async ({ args }) => {
        const heading = 'ラインを追加';

        await waitFor(() => expect(dialog(heading)).toBeVisible());

        for (const label of ['追加', 'キャンセル']) {
            await expect(button(heading, label)).toBeDisabled();
        }

        await userEvent.type(fields(heading).summary, '{Enter}');
        await expect(args.onSubmit).not.toHaveBeenCalled();

        await userEvent.click(button(heading, 'Close'));
        await userEvent.keyboard('{Escape}');
        await userEvent.click(overlay());
        await expect(args.onClose).not.toHaveBeenCalled();
    },
};
