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
    title: string;
    onTitleChange: (title: string) => void;
    author: string;
    onAuthorChange: (author: string) => void;
    source: string;
    onSourceChange: (source: string) => void;
    memo: string;
    onMemoChange: (memo: string) => void;
    errors: { title?: string; author?: string; source?: string; memo?: string };
    processing: boolean;
    onSubmit: () => void;
    onClose: () => void;
    /** 渡したときだけ「削除」を出す */
    onDelete?: () => void;
};

export function ReferenceFormDialog({
    open,
    heading,
    submitLabel,
    title,
    onTitleChange,
    author,
    onAuthorChange,
    source,
    onSourceChange,
    memo,
    onMemoChange,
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
                        <Label htmlFor="reference-title">タイトル</Label>
                        <Input
                            id="reference-title"
                            name="title"
                            autoFocus
                            autoComplete="off"
                            aria-required
                            value={title}
                            onChange={(event) =>
                                onTitleChange(event.target.value)
                            }
                            aria-invalid={errors.title ? true : undefined}
                            aria-describedby={
                                errors.title
                                    ? 'reference-title-error'
                                    : undefined
                            }
                        />
                        <InputError
                            id="reference-title-error"
                            message={errors.title}
                        />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="reference-author">著者</Label>
                        <Input
                            id="reference-author"
                            name="author"
                            autoComplete="off"
                            value={author}
                            onChange={(event) =>
                                onAuthorChange(event.target.value)
                            }
                            aria-invalid={errors.author ? true : undefined}
                            aria-describedby={
                                errors.author
                                    ? 'reference-author-error'
                                    : undefined
                            }
                        />
                        <InputError
                            id="reference-author-error"
                            message={errors.author}
                        />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="reference-source">出典</Label>
                        <Textarea
                            id="reference-source"
                            name="source"
                            className="max-h-[20svh]"
                            value={source}
                            onChange={(event) =>
                                onSourceChange(event.target.value)
                            }
                            aria-invalid={errors.source ? true : undefined}
                            aria-describedby={
                                errors.source
                                    ? 'reference-source-hint reference-source-error'
                                    : 'reference-source-hint'
                            }
                        />
                        <p
                            id="reference-source-hint"
                            className="text-sm text-muted-foreground"
                        >
                            出版社・掲載紙・日付・ページ・URL など
                        </p>
                        <InputError
                            id="reference-source-error"
                            message={errors.source}
                        />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="reference-memo">メモ</Label>
                        <Textarea
                            id="reference-memo"
                            name="memo"
                            className="max-h-[40svh] min-h-32"
                            value={memo}
                            onChange={(event) =>
                                onMemoChange(event.target.value)
                            }
                            aria-invalid={errors.memo ? true : undefined}
                            aria-describedby={
                                errors.memo ? 'reference-memo-error' : undefined
                            }
                        />
                        <InputError
                            id="reference-memo-error"
                            message={errors.memo}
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
