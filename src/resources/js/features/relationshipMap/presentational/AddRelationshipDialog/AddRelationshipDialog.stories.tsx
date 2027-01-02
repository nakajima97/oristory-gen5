import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { AddRelationshipDialog } from '.';

const momotaro = { publicId: 'C1mOmOt7JcW9aQx4VoZk0', name: '桃太郎' };
const dog = { publicId: 'C4dOgPu7JcW9aQx4VoZk0', name: '犬' };
const monkey = { publicId: 'C5mOnKy7JcW9aQx4VoZk0', name: '猿' };

const meta = {
    title: 'RelationshipMap/AddRelationshipDialog',
    component: AddRelationshipDialog,
    args: {
        open: true,
        positionLabel: '猿と出会う',
        characters: [momotaro, dog, monkey],
        source: '',
        onSourceChange: fn(),
        target: '',
        onTargetChange: fn(),
        label: '',
        onLabelChange: fn(),
        currentLabel: null,
        errors: {},
        processing: false,
        onSubmit: fn(),
        onClose: fn(),
    },
} satisfies Meta<typeof AddRelationshipDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

function dialog() {
    return screen.getByRole('dialog', { name: '関係を追加' });
}

function button(name: string) {
    return within(dialog()).getByRole('button', { name });
}

function characterSelect(name: '誰から' | '誰へ') {
    return within(dialog()).getByRole('combobox', { name });
}

function labelInput() {
    return within(dialog()).getByRole('textbox', { name: '関係' });
}

function overlay() {
    const element = document.querySelector('[data-slot="dialog-overlay"]');

    if (!element) {
        throw new Error('モーダルの外側が無い');
    }

    return element;
}

async function openOptions(name: '誰から' | '誰へ') {
    await userEvent.click(characterSelect(name));

    return screen.findAllByRole('option');
}

export const Empty: Story = {
    play: async ({ args }) => {
        await waitFor(() => expect(dialog()).toBeVisible());
        await expect(dialog()).toHaveAccessibleDescription(
            '「猿と出会う」の変化として記録します。',
        );
        await expect(characterSelect('誰から')).toHaveTextContent(
            /^選んでください$/,
        );
        await expect(characterSelect('誰へ')).toHaveTextContent(
            /^選んでください$/,
        );
        await expect(labelInput()).toHaveValue('');
        await expect(
            within(dialog()).queryByRole('status'),
        ).not.toBeInTheDocument();

        await userEvent.type(labelInput(), '愛');
        await expect(args.onLabelChange).toHaveBeenLastCalledWith('愛');

        await userEvent.click(button('キャンセル'));
        await expect(args.onClose).toHaveBeenCalledTimes(1);

        await userEvent.click(button('Close'));
        await expect(args.onClose).toHaveBeenCalledTimes(2);

        await userEvent.keyboard('{Escape}');
        await expect(args.onClose).toHaveBeenCalledTimes(3);

        await userEvent.click(overlay());
        await expect(args.onClose).toHaveBeenCalledTimes(4);
        await expect(args.onSubmit).not.toHaveBeenCalled();

        const sources = await openOptions('誰から');

        await expect(sources.map((option) => option.textContent)).toEqual([
            '桃太郎',
            '犬',
            '猿',
        ]);
        await userEvent.click(sources[1]);
        await expect(args.onSourceChange).toHaveBeenCalledTimes(1);
        await expect(args.onSourceChange).toHaveBeenCalledWith(dog.publicId);
        await waitFor(() => expect(dialog()).toBeVisible());
    },
};

export const Filled: Story = {
    args: { source: dog.publicId, target: monkey.publicId, label: '反発' },
    play: async ({ args }) => {
        await waitFor(() => expect(dialog()).toBeVisible());
        await expect(characterSelect('誰から')).toHaveTextContent(/^犬$/);
        await expect(characterSelect('誰へ')).toHaveTextContent(/^猿$/);
        await expect(labelInput()).toHaveValue('反発');
        await expect(
            within(dialog()).queryByRole('status'),
        ).not.toBeInTheDocument();

        await userEvent.click(button('追加'));
        await expect(args.onSubmit).toHaveBeenCalledTimes(1);
        await expect(args.onClose).not.toHaveBeenCalled();

        const targets = await openOptions('誰へ');

        await expect(targets.map((option) => option.textContent)).toEqual([
            '桃太郎',
            '猿',
        ]);
        await userEvent.click(targets[0]);
        await expect(args.onTargetChange).toHaveBeenCalledTimes(1);
        await expect(args.onTargetChange).toHaveBeenCalledWith(
            momotaro.publicId,
        );
        await waitFor(() => expect(dialog()).toBeVisible());
    },
};

/** 選んだ向きに、すでに関係がある */
export const AlreadyRelated: Story = {
    args: {
        source: dog.publicId,
        target: momotaro.publicId,
        label: '信頼',
        currentLabel: '忠誠',
    },
    play: async () => {
        await waitFor(() => expect(dialog()).toBeVisible());
        await expect(within(dialog()).getByRole('status')).toHaveTextContent(
            'この向きの関係はすでにあります。追加すると、「忠誠」から変わります。',
        );
        await expect(button('追加')).toBeEnabled();
    },
};

export const WithErrors: Story = {
    args: {
        errors: {
            source: '誰からの関係かを選んでください',
            target: '誰への関係かを選んでください',
            label: '関係を入力してください',
        },
    },
    play: async ({ args }) => {
        await waitFor(() => expect(dialog()).toBeVisible());

        for (const [control, message] of [
            [characterSelect('誰から'), args.errors.source],
            [characterSelect('誰へ'), args.errors.target],
            [labelInput(), args.errors.label],
        ] as const) {
            await expect(control).toBeInvalid();
            await expect(control).toHaveAccessibleDescription(message);
        }
    },
};

export const LongText: Story = {
    args: {
        positionLabel: 'とても長い概要のライン'.repeat(23),
        characters: [{ ...momotaro, name: 'a'.repeat(255) }, dog],
        source: momotaro.publicId,
        target: dog.publicId,
        label: 'あ'.repeat(255),
        currentLabel: 'い'.repeat(255),
    },
    play: async () => {
        await waitFor(() => expect(dialog()).toBeVisible());
        await expect(dialog().scrollWidth).toBeLessThanOrEqual(
            dialog().clientWidth,
        );
    },
};

export const Processing: Story = {
    args: { ...Filled.args, processing: true },
    play: async ({ args }) => {
        await waitFor(() => expect(dialog()).toBeVisible());
        await expect(button('追加')).toBeDisabled();
        await expect(button('キャンセル')).toBeDisabled();
        await expect(characterSelect('誰から')).toBeDisabled();
        await expect(characterSelect('誰へ')).toBeDisabled();

        await userEvent.type(labelInput(), '{Enter}');
        await expect(args.onSubmit).not.toHaveBeenCalled();

        await userEvent.click(button('Close'));
        await userEvent.keyboard('{Escape}');
        await userEvent.click(overlay());
        await expect(args.onClose).not.toHaveBeenCalled();
    },
};
