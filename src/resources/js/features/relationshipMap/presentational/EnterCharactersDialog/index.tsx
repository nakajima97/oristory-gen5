import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';

type Props = {
    open: boolean;
    /** 単位の概要。物語の始まりなら「物語の始まり」 */
    positionLabel: string;
    /** この位置でまだ登場していない人物 */
    characters: App.Data.RelationshipMap.RelationshipMapCharacterData[];
    checkedPublicIds: string[];
    onCheckedChange: (publicId: string, checked: boolean) => void;
    processing: boolean;
    onSubmit: () => void;
    onClose: () => void;
};

export function EnterCharactersDialog({
    open,
    positionLabel,
    characters,
    checkedPublicIds,
    onCheckedChange,
    processing,
    onSubmit,
    onClose,
}: Props) {
    const submittable = checkedPublicIds.length > 0 && !processing;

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
                <form onSubmit={handleSubmit} className="grid min-w-0 gap-6">
                    <DialogHeader>
                        <DialogTitle>人物を登場させる</DialogTitle>
                        <DialogDescription className="line-clamp-3 wrap-anywhere">
                            「{positionLabel}」の変化として記録します。
                        </DialogDescription>
                    </DialogHeader>
                    <ul
                        aria-label="登場させる人物"
                        className="max-h-[40svh] divide-y overflow-y-auto rounded-md border"
                    >
                        {characters.map(({ publicId, name }) => (
                            <li
                                key={publicId}
                                className="flex items-center gap-3 px-3"
                            >
                                <Checkbox
                                    id={`enter-character-${publicId}`}
                                    checked={checkedPublicIds.includes(
                                        publicId,
                                    )}
                                    disabled={processing}
                                    onCheckedChange={(checked) =>
                                        onCheckedChange(
                                            publicId,
                                            checked === true,
                                        )
                                    }
                                />
                                <Label
                                    htmlFor={`enter-character-${publicId}`}
                                    className="min-w-0 flex-1 cursor-pointer py-3 leading-normal wrap-anywhere"
                                >
                                    {name}
                                </Label>
                            </li>
                        ))}
                    </ul>
                    <DialogFooter>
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
                            登場させる
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
