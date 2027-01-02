import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, screen, userEvent, waitFor, within } from 'storybook/test';
import { StructureDeleteDialog } from '.';

const meta = {
    title: 'Structure/StructureDeleteDialog',
    component: StructureDeleteDialog,
    args: {
        open: true,
        unit: 'line',
        summary: '灯台の街に着く',
        sequenceCount: 2,
        sceneCount: 6,
        presenceChangeCount: 0,
        relationshipChangeCount: 0,
        processing: false,
        onCancel: fn(),
        onConfirm: fn(),
    },
} satisfies Meta<typeof StructureDeleteDialog>;

export default meta;

type Story = StoryObj<typeof meta>;

function dialog(unitName: string) {
    return screen.getByRole('dialog', {
        name: `${unitName}を削除しますか？`,
    });
}

function button(unitName: string, name: string) {
    return within(dialog(unitName)).getByRole('button', { name });
}

async function expectDescription(unitName: string, description: string) {
    await waitFor(() => expect(dialog(unitName)).toBeVisible());
    await expect(dialog(unitName)).toHaveAccessibleDescription(description);
}

export const Line: Story = {
    play: async ({ args }) => {
        await expectDescription(
            'ライン',
            '「灯台の街に着く」を削除します。中にあるシークエンス2件とシーン6件も削除されます。削除すると元に戻せません。',
        );

        await userEvent.click(button('ライン', 'キャンセル'));
        await expect(args.onCancel).toHaveBeenCalledTimes(1);

        await userEvent.click(button('ライン', 'Close'));
        await expect(args.onCancel).toHaveBeenCalledTimes(2);

        await userEvent.keyboard('{Escape}');
        await expect(args.onCancel).toHaveBeenCalledTimes(3);
        await expect(args.onConfirm).not.toHaveBeenCalled();

        await userEvent.click(button('ライン', '削除する'));
        await expect(args.onConfirm).toHaveBeenCalledTimes(1);
        await expect(args.onCancel).toHaveBeenCalledTimes(3);
    },
};

export const LineWithoutScenes: Story = {
    args: { sequenceCount: 1, sceneCount: 0 },
    play: async () => {
        await expectDescription(
            'ライン',
            '「灯台の街に着く」を削除します。中にあるシークエンス1件も削除されます。削除すると元に戻せません。',
        );
    },
};

export const EmptyLine: Story = {
    args: { sequenceCount: 0, sceneCount: 0 },
    play: async () => {
        await expectDescription(
            'ライン',
            '「灯台の街に着く」を削除します。削除すると元に戻せません。',
        );
    },
};

export const LineWithPresenceChanges: Story = {
    args: { presenceChangeCount: 5 },
    play: async () => {
        await expectDescription(
            'ライン',
            '「灯台の街に着く」を削除します。中にあるシークエンス2件とシーン6件も削除されます。相関図に記録した登場・退場5件も消えます。削除すると元に戻せません。',
        );
    },
};

/** 登場・退場と、関係の変化の両方が記録されている */
export const LineWithBothChanges: Story = {
    args: { presenceChangeCount: 5, relationshipChangeCount: 3 },
    play: async () => {
        await expectDescription(
            'ライン',
            '「灯台の街に着く」を削除します。中にあるシークエンス2件とシーン6件も削除されます。相関図に記録した登場・退場5件と関係の変化3件も消えます。削除すると元に戻せません。',
        );
    },
};

export const LineWithRelationshipChanges: Story = {
    args: { relationshipChangeCount: 3 },
    play: async () => {
        await expectDescription(
            'ライン',
            '「灯台の街に着く」を削除します。中にあるシークエンス2件とシーン6件も削除されます。相関図に記録した関係の変化3件も消えます。削除すると元に戻せません。',
        );
    },
};

export const Sequence: Story = {
    args: {
        unit: 'sequence',
        summary: '街の入口',
        sequenceCount: 0,
        sceneCount: 3,
    },
    play: async () => {
        await expectDescription(
            'シークエンス',
            '「街の入口」を削除します。中にあるシーン3件も削除されます。削除すると元に戻せません。',
        );
    },
};

export const Scene: Story = {
    args: {
        unit: 'scene',
        summary: '最終列車を降りる',
        sequenceCount: 0,
        sceneCount: 0,
    },
    play: async () => {
        await expectDescription(
            'シーン',
            '「最終列車を降りる」を削除します。削除すると元に戻せません。',
        );
    },
};

export const SceneWithPresenceChanges: Story = {
    args: {
        unit: 'scene',
        summary: '最終列車を降りる',
        sequenceCount: 0,
        sceneCount: 0,
        presenceChangeCount: 1,
    },
    play: async () => {
        await expectDescription(
            'シーン',
            '「最終列車を降りる」を削除します。相関図に記録した登場・退場1件も消えます。削除すると元に戻せません。',
        );
    },
};

export const LongSummary: Story = {
    args: { summary: 'a'.repeat(255) },
    play: async ({ args }) => {
        await waitFor(() => expect(dialog('ライン')).toBeVisible());
        await expect(
            within(dialog('ライン')).getByText(args.summary, { exact: false }),
        ).toBeVisible();
        await expect(dialog('ライン').scrollWidth).toBeLessThanOrEqual(
            dialog('ライン').clientWidth,
        );
    },
};

export const Processing: Story = {
    args: { processing: true },
    play: async ({ args }) => {
        await waitFor(() => expect(dialog('ライン')).toBeVisible());
        await expect(button('ライン', '削除する')).toBeDisabled();
        await expect(button('ライン', 'キャンセル')).toBeDisabled();

        const overlay = document.querySelector('[data-slot="dialog-overlay"]');

        if (!overlay) {
            throw new Error('確認の外側が無い');
        }

        await userEvent.click(button('ライン', 'Close'));
        await userEvent.keyboard('{Escape}');
        await userEvent.click(overlay);
        await expect(args.onCancel).not.toHaveBeenCalled();
        await expect(args.onConfirm).not.toHaveBeenCalled();
    },
};
