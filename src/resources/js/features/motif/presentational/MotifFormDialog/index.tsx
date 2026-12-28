import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';

type Props = {
    open: boolean;
    heading: string;
    submitLabel: string;
    name: string;
    onNameChange: (name: string) => void;
    description: string;
    onDescriptionChange: (description: string) => void;
    errors: { name?: string; description?: string };
    processing: boolean;
    onSubmit: () => void;
    onClose: () => void;
    /** 渡したときだけ「削除」を出す */
    onDelete?: () => void;
};

export function MotifFormDialog({
    open,
    heading,
    submitLabel,
    name,
    onNameChange,
    description,
    onDescriptionChange,
    errors,
    processing,
    onSubmit,
    onClose,
    onDelete,
}: Props) {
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
                aria-describedby={undefined}
                className="max-h-[calc(100svh-2rem)] overflow-y-auto"
            >
                <form
                    noValidate
                    onSubmit={handleSubmit}
                    className="grid min-w-0 gap-6"
                >
                    <DialogHeader>
                        <DialogTitle>{heading}</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-2">
                        <Label htmlFor="motif-name">名前</Label>
                        <Input
                            id="motif-name"
                            name="name"
                            autoFocus
                            autoComplete="off"
                            aria-required
                            value={name}
                            onChange={(event) =>
                                onNameChange(event.target.value)
                            }
                            aria-invalid={errors.name ? true : undefined}
                            aria-describedby={
                                errors.name ? 'motif-name-error' : undefined
                            }
                        />
                        <InputError
                            id="motif-name-error"
                            message={errors.name}
                        />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="motif-description">説明</Label>
                        <Textarea
                            id="motif-description"
                            name="description"
                            className="max-h-[40svh] min-h-32"
                            value={description}
                            onChange={(event) =>
                                onDescriptionChange(event.target.value)
                            }
                            aria-invalid={errors.description ? true : undefined}
                            aria-describedby={
                                errors.description
                                    ? 'motif-description-error'
                                    : undefined
                            }
                        />
                        <InputError
                            id="motif-description-error"
                            message={errors.description}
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
