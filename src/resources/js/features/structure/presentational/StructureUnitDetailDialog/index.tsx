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
    unit: 'line' | 'sequence' | 'scene';
    /** 属する単位の概要。ラインから順に並べる。ラインなら空の配列 */
    ancestorSummaries: string[];
    summary: string;
    detail: string | null;
    onClose: () => void;
};

const unitNames = {
    line: 'ライン',
    sequence: 'シークエンス',
    scene: 'シーン',
};

export function StructureUnitDetailDialog({
    open,
    unit,
    ancestorSummaries,
    summary,
    detail,
    onClose,
}: Props) {
    return (
        <Dialog
            open={open}
            onOpenChange={(nextOpen) => {
                if (!nextOpen) {
                    onClose();
                }
            }}
        >
            <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto">
                <DialogHeader className="min-w-0 pr-4 text-left">
                    <DialogDescription className="wrap-anywhere">
                        {[...ancestorSummaries, unitNames[unit]].join(' › ')}
                    </DialogDescription>
                    <DialogTitle className="leading-snug wrap-anywhere">
                        {summary}
                    </DialogTitle>
                </DialogHeader>
                {detail === null ? (
                    <p className="text-sm text-muted-foreground">
                        詳細は書かれていません
                    </p>
                ) : (
                    <p className="min-w-0 text-sm wrap-anywhere whitespace-pre-line">
                        {detail}
                    </p>
                )}
                <DialogFooter>
                    <Button type="button" variant="outline" onClick={onClose}>
                        閉じる
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
