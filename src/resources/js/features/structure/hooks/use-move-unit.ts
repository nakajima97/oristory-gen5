import { router } from '@inertiajs/react';
import { useState } from 'react';
import type {
    MoveDestination,
    MovingUnit,
} from '@/features/structure/presentational/StructurePage';
import { toMoveRequest } from '@/features/structure/utils/move-request';

export function useMoveUnit(storyPublicId: string) {
    const [moving, setMoving] = useState<MovingUnit | null>(null);
    const [moveProcessing, setMoveProcessing] = useState(false);

    const stopMoving = () => setMoving(null);

    const handleMove = (destination: MoveDestination) => {
        if (moving) {
            const { url, data } = toMoveRequest(
                storyPublicId,
                moving,
                destination,
            );

            router.put(url, data, {
                preserveScroll: true,
                onStart: () => setMoveProcessing(true),
                onSuccess: stopMoving,
                onFinish: () => setMoveProcessing(false),
            });
        }
    };

    return {
        moving,
        moveProcessing,
        onStartMove: setMoving,
        onCancelMove: stopMoving,
        onMove: handleMove,
    };
}
