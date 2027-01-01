import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

type Props = {
    open: boolean;
    onStay: () => void;
    onDiscard: () => void;
};

export function ReferenceDiscardDialog({ open, onStay, onDiscard }: Props) {
    return (
        <Dialog
            open={open}
            onOpenChange={(nextOpen) => {
                if (!nextOpen) {
                    onStay();
                }
            }}
        >
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>保存していない入力があります</DialogTitle>
                    <DialogDescription>
                        このまま閉じると、入力した内容は失われます。
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button type="button" variant="outline" onClick={onStay}>
                        入力に戻る
                    </Button>
                    <Button
                        type="button"
                        variant="destructive"
                        onClick={onDiscard}
                    >
                        保存せずに閉じる
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
