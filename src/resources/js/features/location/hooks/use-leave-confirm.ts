import { router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';

type PendingLeave = { type: 'visit'; url: string } | { type: 'history' };

type LeaveConfirm = {
    open: boolean;
    onStay: () => void;
    onLeave: () => void;
};

/** 未保存の入力がある間、ページからの移動を止めて確認を求める */
export function useLeaveConfirm(hasUnsavedChanges: boolean): LeaveConfirm {
    const [pendingLeave, setPendingLeave] = useState<PendingLeave | null>(null);
    const leaveConfirmed = useRef(false);

    useEffect(() => {
        if (!hasUnsavedChanges) {
            return;
        }

        const removeBeforeListener = router.on('before', (event) => {
            const { visit } = event.detail;

            if (
                leaveConfirmed.current ||
                visit.method !== 'get' ||
                visit.prefetch
            ) {
                return;
            }

            event.preventDefault();
            setPendingLeave({ type: 'visit', url: visit.url.href });
        });

        const handlePopState = (event: PopStateEvent) => {
            if (leaveConfirmed.current) {
                return;
            }

            event.stopImmediatePropagation();
            // popstate の時点で URL はもう移動先に変わっている。今のページを履歴に積み直して、URL を戻す
            router.push({ preserveScroll: true, preserveState: true });
            setPendingLeave({ type: 'history' });
        };

        const handleBeforeUnload = (event: BeforeUnloadEvent) => {
            if (!leaveConfirmed.current) {
                event.preventDefault();
            }
        };

        // Inertia も window の popstate でページを切り替える。先に受け取って止めるため、capture で登録する
        window.addEventListener('popstate', handlePopState, { capture: true });
        window.addEventListener('beforeunload', handleBeforeUnload);

        return () => {
            removeBeforeListener();
            window.removeEventListener('popstate', handlePopState, {
                capture: true,
            });
            window.removeEventListener('beforeunload', handleBeforeUnload);
        };
    }, [hasUnsavedChanges]);

    const handleLeave = () => {
        if (pendingLeave === null) {
            return;
        }

        setPendingLeave(null);
        leaveConfirmed.current = true;

        if (pendingLeave.type === 'history') {
            window.history.back();

            return;
        }

        // 移動できずにページに残ったら、次の移動ではまた確認する
        const askAgain = () => {
            leaveConfirmed.current = false;
        };

        router.visit(pendingLeave.url, {
            onCancel: askAgain,
            onHttpException: askAgain,
            onNetworkError: askAgain,
        });
    };

    return {
        open: pendingLeave !== null,
        onStay: () => setPendingLeave(null),
        onLeave: handleLeave,
    };
}
