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

type Props = {
    open: boolean;
    sourceName: string;
    targetName: string;
    /** 単位の概要。物語の始まりなら「物語の始まり」 */
    positionLabel: string;
    /** 図に出ている今のラベル */
    currentLabel: string;
    label: string;
    onLabelChange: (label: string) => void;
    errors: { label?: string };
    processing: boolean;
    onSubmit: () => void;
    onEnd: () => void;
    onClose: () => void;
};

export function EditRelationshipDialog({
    open,
    sourceName,
    targetName,
    positionLabel,
    currentLabel,
    label,
    onLabelChange,
    errors,
    processing,
    onSubmit,
    onEnd,
    onClose,
}: Props) {
    const submittable = label.trim() !== currentLabel && !processing;

    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (submittable) {
            onSubmit();
        }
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
                        <DialogTitle className="leading-normal wrap-anywhere">
                            {sourceName} → {targetName}
                        </DialogTitle>
                        <DialogDescription className="line-clamp-3 wrap-anywhere">
                            「{positionLabel}」の変化として記録します。
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-2">
                        <Label htmlFor="relationship-new-label">関係</Label>
                        <Input
                            id="relationship-new-label"
                            name="label"
                            autoFocus
                            autoComplete="off"
                            aria-required
                            value={label}
                            onChange={(event) =>
                                onLabelChange(event.target.value)
                            }
                            aria-invalid={errors.label ? true : undefined}
                            aria-describedby={
                                errors.label
                                    ? 'relationship-new-label-error'
                                    : undefined
                            }
                        />
                        <InputError
                            id="relationship-new-label-error"
                            message={errors.label}
                        />
                    </div>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="ghost"
                            disabled={processing}
                            onClick={onEnd}
                            className="text-destructive hover:text-destructive sm:mr-auto"
                        >
                            ここで関係を終える
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            disabled={processing}
                            onClick={onClose}
                        >
                            キャンセル
                        </Button>
                        <Button type="submit" disabled={!submittable}>
                            {processing && <Spinner aria-hidden />}
                            変更する
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
