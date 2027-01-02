import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';

export type StructureUnitTarget =
    | { action: 'add'; unit: 'line' }
    | { action: 'add'; unit: 'sequence'; lineSummary: string }
    | { action: 'add'; unit: 'scene'; sequenceSummary: string }
    | { action: 'edit'; unit: 'line' }
    | { action: 'edit'; unit: 'sequence'; lineSummary: string }
    | {
          action: 'edit';
          unit: 'scene';
          lineSummary: string;
          sequenceSummary: string;
      };

type Props = {
    open: boolean;
    target: StructureUnitTarget;
    summary: string;
    onSummaryChange: (summary: string) => void;
    detail: string;
    onDetailChange: (detail: string) => void;
    errors: { summary?: string; detail?: string };
    processing: boolean;
    onSubmit: () => void;
    onClose: () => void;
    /** 渡したときだけ「削除」を出す */
    onDelete?: () => void;
};

function addTexts(target: Extract<StructureUnitTarget, { action: 'add' }>) {
    switch (target.unit) {
        case 'line':
            return {
                heading: 'ラインを追加',
                description: '構成の最後に追加します。',
            };
        case 'sequence':
            return {
                heading: 'シークエンスを追加',
                description: `ライン「${target.lineSummary}」の最後に追加します。`,
            };
        case 'scene':
            return {
                heading: 'シーンを追加',
                description: `シークエンス「${target.sequenceSummary}」の最後に追加します。`,
            };
    }
}

function editTexts(target: Extract<StructureUnitTarget, { action: 'edit' }>) {
    switch (target.unit) {
        case 'line':
            return { heading: 'ラインを編集', description: null };
        case 'sequence':
            return {
                heading: 'シークエンスを編集',
                description: target.lineSummary,
            };
        case 'scene':
            return {
                heading: 'シーンを編集',
                description: `${target.lineSummary} › ${target.sequenceSummary}`,
            };
    }
}

function texts(target: StructureUnitTarget) {
    return target.action === 'add'
        ? { ...addTexts(target), submitLabel: '追加' }
        : { ...editTexts(target), submitLabel: '保存' };
}

export function StructureUnitFormDialog({
    open,
    target,
    summary,
    onSummaryChange,
    detail,
    onDetailChange,
    errors,
    processing,
    onSubmit,
    onClose,
    onDelete,
}: Props) {
    const { heading, description, submitLabel } = texts(target);

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (processing) {
            return;
        }

        onSubmit();
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(nextOpen) => {
                if (!nextOpen && !processing) {
                    onClose();
                }
            }}
        >
            <DialogContent
                {...(description === null && { 'aria-describedby': undefined })}
                className="max-h-[calc(100svh-2rem)] overflow-y-auto"
            >
                <form
                    noValidate
                    onSubmit={handleSubmit}
                    className="grid min-w-0 gap-6"
                >
                    <DialogHeader>
                        <DialogTitle>{heading}</DialogTitle>
                        {description !== null && (
                            <DialogDescription className="line-clamp-3 wrap-anywhere">
                                {description}
                            </DialogDescription>
                        )}
                    </DialogHeader>
                    <div className="grid gap-2">
                        <Label htmlFor="structure-unit-summary">概要</Label>
                        <Input
                            id="structure-unit-summary"
                            name="summary"
                            autoFocus
                            autoComplete="off"
                            aria-required
                            value={summary}
                            onChange={(event) =>
                                onSummaryChange(event.target.value)
                            }
                            aria-invalid={errors.summary ? true : undefined}
                            aria-describedby={
                                errors.summary
                                    ? 'structure-unit-summary-error'
                                    : undefined
                            }
                        />
                        <InputError
                            id="structure-unit-summary-error"
                            message={errors.summary}
                        />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="structure-unit-detail">詳細</Label>
                        <Textarea
                            id="structure-unit-detail"
                            name="detail"
                            className="max-h-[40svh] min-h-32"
                            value={detail}
                            onChange={(event) =>
                                onDetailChange(event.target.value)
                            }
                            aria-invalid={errors.detail ? true : undefined}
                            aria-describedby={
                                errors.detail
                                    ? 'structure-unit-detail-error'
                                    : undefined
                            }
                        />
                        <InputError
                            id="structure-unit-detail-error"
                            message={errors.detail}
                        />
                    </div>
                    <DialogFooter>
                        {onDelete && (
                            <Button
                                type="button"
                                variant="ghost"
                                disabled={processing}
                                onClick={onDelete}
                                className="text-destructive hover:text-destructive sm:mr-auto"
                            >
                                削除
                            </Button>
                        )}
                        <Button
                            type="button"
                            variant="outline"
                            disabled={processing}
                            onClick={onClose}
                        >
                            キャンセル
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing && <Spinner aria-hidden />}
                            {submitLabel}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
