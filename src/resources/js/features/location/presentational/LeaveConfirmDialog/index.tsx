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
    onLeave: () => void;
};

export function LeaveConfirmDialog({ open, onStay, onLeave }: Props) {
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
                        このまま移動すると、入力した内容は失われます。
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button type="button" variant="outline" onClick={onStay}>
                        入力に戻る
                    </Button>
                    <Button
                        type="button"
                        variant="destructive"
                        onClick={onLeave}
                    >
                        保存せずに移動
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
