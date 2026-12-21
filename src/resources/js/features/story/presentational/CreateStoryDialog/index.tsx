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
    onOpenChange: (open: boolean) => void;
    title: string;
    onTitleChange: (title: string) => void;
    error?: string;
    processing: boolean;
    onSubmit: () => void;
};

export function CreateStoryDialog({
    open,
    onOpenChange,
    title,
    onTitleChange,
    error,
    processing,
    onSubmit,
}: Props) {
    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (processing) {
            return;
        }

        onSubmit();
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent aria-describedby={undefined}>
                <form noValidate onSubmit={handleSubmit} className="grid gap-6">
                    <DialogHeader>
                        <DialogTitle>新しい作品</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-2">
                        <Label htmlFor="create-story-title">タイトル</Label>
                        <Input
                            id="create-story-title"
                            name="title"
                            autoFocus
                            autoComplete="off"
                            value={title}
                            onChange={(event) =>
                                onTitleChange(event.target.value)
                            }
                            aria-invalid={error ? true : undefined}
                            aria-describedby={
                                error ? 'create-story-title-error' : undefined
                            }
                        />
                        <InputError
                            id="create-story-title-error"
                            message={error}
                        />
                    </div>
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => onOpenChange(false)}
                        >
                            キャンセル
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing && <Spinner aria-hidden />}
                            作成
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
