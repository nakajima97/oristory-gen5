import type {
    MoveDestination,
    MovingUnit,
} from '@/features/structure/presentational/StructurePage';
import { move as moveLine } from '@/routes/stories/lines';
import { move as moveScene } from '@/routes/stories/scenes';
import { move as moveSequence } from '@/routes/stories/sequences';

type MoveRequest = { url: string; data: Record<string, string | null> };

export function toMoveRequest(
    story: string,
    { unit, publicId }: MovingUnit,
    { parentPublicId, afterPublicId }: MoveDestination,
): MoveRequest {
    switch (unit) {
        case 'line':
            return {
                url: moveLine.url({ story, line: publicId }),
                data: { after: afterPublicId },
            };
        case 'sequence':
            return {
                url: moveSequence.url({ story, sequence: publicId }),
                data: { line: parentPublicId, after: afterPublicId },
            };
        case 'scene':
            return {
                url: moveScene.url({ story, scene: publicId }),
                data: { sequence: parentPublicId, after: afterPublicId },
            };
    }
}
