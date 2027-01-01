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
    reading: string;
    onReadingChange: (reading: string) => void;
    description: string;
    onDescriptionChange: (description: string) => void;
    errors: { name?: string; reading?: string; description?: string };
    processing: boolean;
    onSubmit: () => void;
    onClose: () => void;
    /** 渡したときだけ「削除」を出す */
    onDelete?: () => void;
};

export function TermFormDialog({
    open,
    heading,
    submitLabel,
    name,
    onNameChange,
    reading,
    onReadingChange,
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
                        <Label htmlFor="term-name">名前</Label>
                        <Input
                            id="term-name"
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
                                errors.name ? 'term-name-error' : undefined
                            }
                        />
                        <InputError
                            id="term-name-error"
                            message={errors.name}
                        />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="term-reading">読み</Label>
                        <Input
                            id="term-reading"
                            name="reading"
                            autoComplete="off"
                            value={reading}
                            onChange={(event) =>
                                onReadingChange(event.target.value)
                            }
                            aria-invalid={errors.reading ? true : undefined}
                            aria-describedby={
                                errors.reading
                                    ? 'term-reading-error'
                                    : undefined
                            }
                        />
                        <InputError
                            id="term-reading-error"
                            message={errors.reading}
                        />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="term-description">説明</Label>
                        <Textarea
                            id="term-description"
                            name="description"
                            className="max-h-[40svh] min-h-32"
                            value={description}
                            onChange={(event) =>
                                onDescriptionChange(event.target.value)
                            }
                            aria-invalid={errors.description ? true : undefined}
                            aria-describedby={
                                errors.description
                                    ? 'term-description-error'
                                    : undefined
                            }
                        />
                        <InputError
                            id="term-description-error"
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
