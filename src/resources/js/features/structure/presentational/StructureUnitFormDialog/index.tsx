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
    | { unit: 'line' }
    | { unit: 'sequence'; lineSummary: string }
    | { unit: 'scene'; sequenceSummary: string };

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
};

function texts(target: StructureUnitTarget) {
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
}: Props) {
    const { heading, description } = texts(target);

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
            <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto">
                <form
                    noValidate
                    onSubmit={handleSubmit}
                    className="grid min-w-0 gap-6"
                >
                    <DialogHeader>
                        <DialogTitle>{heading}</DialogTitle>
                        <DialogDescription className="line-clamp-3 wrap-anywhere">
                            {description}
                        </DialogDescription>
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
                            追加
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
