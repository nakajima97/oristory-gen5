import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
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

const sourceHint = '出版社・掲載紙・日付・ページ・URL など';

function dialog(heading: string) {
    return screen.getByRole('dialog', { name: heading });
}

function button(heading: string, name: string) {
    return within(dialog(heading)).getByRole('button', { name });
}

function fields(heading: string) {
    const field = (name: string) =>
        within(dialog(heading)).getByRole('textbox', { name });

    return {
        title: field('タイトル'),
        author: field('著者'),
        source: field('出典'),
        memo: field('メモ'),
    };
}

function overlay() {
    const element = document.querySelector('[data-slot="dialog-overlay"]');

    if (!element) {
        throw new Error('モーダルの外側が無い');
    }

    return element;
}

export const Create: Story = {
    play: async ({ args }) => {
        await waitFor(() => expect(dialog(args.heading)).toBeVisible());

        const { title, author, source, memo } = fields(args.heading);

        for (const field of [title, author, source, memo]) {
            await expect(field).toHaveValue('');
            await expect(field).not.toHaveAttribute('aria-invalid');
            await expect(field).not.toHaveAttribute('maxlength');
        }

        await waitFor(() => expect(title).toHaveFocus());
        await expect(source).toHaveAccessibleDescription(sourceHint);
        await expect(
            within(dialog(args.heading)).queryByRole('button', {
                name: '削除',
            }),
        ).not.toBeInTheDocument();

        for (const { field, onChange } of [
            { field: title, onChange: args.onTitleChange },
            { field: author, onChange: args.onAuthorChange },
            { field: source, onChange: args.onSourceChange },
            { field: memo, onChange: args.onMemoChange },
        ]) {
            await userEvent.type(field, 'あ');
            await expect(onChange).toHaveBeenCalledTimes(1);
            await expect(onChange).toHaveBeenLastCalledWith('あ');
        }

        for (const { field, onChange } of [
            { field: source, onChange: args.onSourceChange },
            { field: memo, onChange: args.onMemoChange },
        ]) {
            await userEvent.type(field, '{Enter}');
            await expect(onChange).toHaveBeenLastCalledWith('\n');
        }

        await expect(args.onSubmit).not.toHaveBeenCalled();

        await userEvent.click(button(args.heading, args.submitLabel));
        await expect(args.onSubmit).toHaveBeenCalledTimes(1);

        await userEvent.type(title, '{Enter}');
        await expect(args.onSubmit).toHaveBeenCalledTimes(2);

        await userEvent.type(author, '{Enter}');
        await expect(args.onSubmit).toHaveBeenCalledTimes(3);
        await expect(args.onClose).not.toHaveBeenCalled();

        await userEvent.click(button(args.heading, 'キャンセル'));
        await expect(args.onClose).toHaveBeenCalledTimes(1);

        await userEvent.click(button(args.heading, 'Close'));
        await expect(args.onClose).toHaveBeenCalledTimes(2);

        await userEvent.keyboard('{Escape}');
        await expect(args.onClose).toHaveBeenCalledTimes(3);

        await userEvent.click(overlay());
        await expect(args.onClose).toHaveBeenCalledTimes(4);
        await expect(args.onSubmit).toHaveBeenCalledTimes(3);
    },
};

export const Detail: Story = {
    args: detail,
    play: async ({ args }) => {
        await waitFor(() => expect(dialog(args.heading)).toBeVisible());

        const { title, author, source, memo } = fields(args.heading);

        await expect(title).toHaveValue(args.title);
        await expect(author).toHaveValue(args.author);
        await expect(source).toHaveValue(args.source);
        await expect(memo).toHaveValue(args.memo);

        await userEvent.click(button(args.heading, args.submitLabel));
        await expect(args.onSubmit).toHaveBeenCalledTimes(1);
        await expect(args.onDelete).not.toHaveBeenCalled();

        await userEvent.click(button(args.heading, '削除'));
        await expect(args.onDelete).toHaveBeenCalledTimes(1);
        await expect(args.onSubmit).toHaveBeenCalledTimes(1);
        await expect(args.onClose).not.toHaveBeenCalled();
    },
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
    play: async ({ args }) => {
        await waitFor(() => expect(dialog(args.heading)).toBeVisible());

        const content = dialog(args.heading);
        const { source, memo } = fields(args.heading);

        await expect(content.scrollWidth).toBeLessThanOrEqual(
            content.clientWidth,
        );
        await expect(content.offsetHeight).toBeLessThanOrEqual(
            window.innerHeight,
        );

        for (const { field, maxRatio } of [
            { field: source, maxRatio: 0.2 },
            { field: memo, maxRatio: 0.4 },
        ]) {
            await expect(field.offsetHeight).toBeLessThanOrEqual(
                Math.ceil(window.innerHeight * maxRatio),
            );
            await expect(field.scrollHeight).toBeGreaterThan(
                field.clientHeight,
            );
        }
    },
};

export const RequiredError: Story = {
    args: {
        title: '　 ',
        errors: { title: 'タイトルを入力してください' },
    },
    play: async ({ args }) => {
        await waitFor(() => expect(dialog(args.heading)).toBeVisible());

        const { title, author, source, memo } = fields(args.heading);

        await expect(title).toHaveValue(args.title);
        await expect(title).toHaveAttribute('aria-invalid', 'true');
        await expect(title).toHaveAccessibleDescription(
            'タイトルを入力してください',
        );

        for (const field of [author, source, memo]) {
            await expect(field).not.toHaveAttribute('aria-invalid');
        }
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
    play: async ({ args }) => {
        await waitFor(() => expect(dialog(args.heading)).toBeVisible());

        const { title, author, source, memo } = fields(args.heading);

        for (const { field, value, description } of [
            {
                field: title,
                value: args.title,
                description: 'タイトルは255文字以内で入力してください',
            },
            {
                field: author,
                value: args.author,
                description: '著者は255文字以内で入力してください',
            },
            {
                field: source,
                value: args.source,
                description: `${sourceHint} 出典は2,000文字以内で入力してください`,
            },
            {
                field: memo,
                value: args.memo,
                description: 'メモは10,000文字以内で入力してください',
            },
        ]) {
            await expect(field).toHaveValue(value);
            await expect(field).toHaveAttribute('aria-invalid', 'true');
            await expect(field).toHaveAccessibleDescription(description);
        }
    },
};

export const Processing: Story = {
    args: { ...detail, processing: true },
    play: async ({ args }) => {
        await waitFor(() => expect(dialog(args.heading)).toBeVisible());

        for (const label of [args.submitLabel, 'キャンセル', '削除']) {
            await expect(button(args.heading, label)).toBeDisabled();
        }

        await userEvent.type(fields(args.heading).title, '{Enter}');
        await expect(args.onSubmit).not.toHaveBeenCalled();

        await userEvent.click(button(args.heading, 'Close'));
        await userEvent.keyboard('{Escape}');
        await userEvent.click(overlay());
        await expect(args.onClose).not.toHaveBeenCalled();
    },
};
