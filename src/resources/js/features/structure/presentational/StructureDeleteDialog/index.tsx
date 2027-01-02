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
    unit: 'line' | 'sequence' | 'scene';
    summary: string;
    /** 一緒に削除されるシークエンスの件数 */
    sequenceCount: number;
    /** 一緒に削除されるシーンの件数 */
    sceneCount: number;
    /** 一緒に消える登場・退場の記録の件数。中の単位の分も含む */
    presenceChangeCount: number;
    /** 一緒に消える関係の変化の記録の件数。中の単位の分も含む */
    relationshipChangeCount: number;
    processing: boolean;
    onCancel: () => void;
    onConfirm: () => void;
};

const unitNames = {
    line: 'ライン',
    sequence: 'シークエンス',
    scene: 'シーン',
};

function joinCounts(items: { name: string; count: number }[]) {
    return items
        .filter(({ count }) => count > 0)
        .map(({ name, count }) => `${name}${count}件`)
        .join('と');
}

export function StructureDeleteDialog({
    open,
    unit,
    summary,
    sequenceCount,
    sceneCount,
    presenceChangeCount,
    relationshipChangeCount,
    processing,
    onCancel,
    onConfirm,
}: Props) {
    const contents = joinCounts([
        { name: 'シークエンス', count: sequenceCount },
        { name: 'シーン', count: sceneCount },
    ]);
    const changes = joinCounts([
        { name: '登場・退場', count: presenceChangeCount },
        { name: '関係の変化', count: relationshipChangeCount },
    ]);

    return (
        <Dialog
            open={open}
            onOpenChange={(nextOpen) => {
                if (!nextOpen && !processing) {
                    onCancel();
                }
            }}
        >
            <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto">
                <DialogHeader className="min-w-0">
                    <DialogTitle>{unitNames[unit]}を削除しますか？</DialogTitle>
                    <DialogDescription className="wrap-anywhere">
                        「{summary}」を削除します。
                        {contents !== '' && (
                            <strong className="font-medium text-foreground">
                                中にある{contents}も削除されます。
                            </strong>
                        )}
                        {changes !== '' && (
                            <strong className="font-medium text-foreground">
                                相関図に記録した{changes}も消えます。
                            </strong>
                        )}
                        削除すると元に戻せません。
                    </DialogDescription>
                </DialogHeader>
                <DialogFooter>
                    <Button
                        type="button"
                        variant="outline"
                        disabled={processing}
                        onClick={onCancel}
                    >
                        キャンセル
                    </Button>
                    <Button
                        type="button"
                        variant="destructive"
                        disabled={processing}
                        onClick={onConfirm}
                    >
                        {processing && <Spinner aria-hidden />}
                        削除する
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
