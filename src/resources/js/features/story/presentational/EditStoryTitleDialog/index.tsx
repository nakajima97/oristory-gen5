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

type Props = {
    open: boolean;
    title: string;
    onTitleChange: (title: string) => void;
    error?: string;
    processing: boolean;
    onSubmit: () => void;
    onClose: () => void;
};

export function EditStoryTitleDialog({
    open,
    title,
    onTitleChange,
    error,
    processing,
    onSubmit,
    onClose,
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
            <DialogContent aria-describedby={undefined}>
                <form
                    noValidate
                    onSubmit={handleSubmit}
                    className="grid min-w-0 gap-6"
                >
                    <DialogHeader>
                        <DialogTitle>タイトルを編集</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-2">
                        <Label htmlFor="edit-story-title">タイトル</Label>
                        <Input
                            id="edit-story-title"
                            name="title"
                            autoFocus
                            autoComplete="off"
                            aria-required
                            value={title}
                            onChange={(event) =>
                                onTitleChange(event.target.value)
                            }
                            aria-invalid={error ? true : undefined}
                            aria-describedby={
                                error ? 'edit-story-title-error' : undefined
                            }
                        />
                        <InputError
                            id="edit-story-title-error"
                            message={error}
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
                            保存
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
