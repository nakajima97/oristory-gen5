import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Spinner } from '@/components/ui/spinner';

type Props = {
    open: boolean;
    characterName: string;
    /** 単位の概要。物語の始まりなら「物語の始まり」 */
    positionLabel: string;
    processing: boolean;
    onConfirm: () => void;
    onClose: () => void;
};

export function ExitCharacterDialog({
    open,
    characterName,
    positionLabel,
    processing,
    onConfirm,
    onClose,
}: Props) {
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
                <DialogHeader className="min-w-0">
                    <DialogTitle className="leading-normal wrap-anywhere">
                        {characterName}
                    </DialogTitle>
                    <DialogDescription className="wrap-anywhere">
                        退場させると、「{positionLabel}
                        」の変化として記録します。
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        disabled={processing}
                        onClick={onClose}
                    >
                        キャンセル
                    </Button>
                    <Button
                        type="button"
                        disabled={processing}
                        onClick={onConfirm}
                    >
                        {processing && <Spinner aria-hidden />}
                        ここで退場させる
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
