import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { layOut, nodeSize } from './layout';

type RelationshipData = App.Data.RelationshipMap.RelationshipData;

type Props = {
    /** 1 人以上 */
    characters: App.Data.RelationshipMap.PresentCharacterData[];
    /** 関係元と関係先は、どちらも characters にいる */
    relationships: RelationshipData[];
    onSelectCharacter: (publicId: string) => void;
    onSelectRelationship: (relationship: RelationshipData) => void;
};

export function RelationshipFigure({
    characters,
    relationships,
    onSelectCharacter,
    onSelectRelationship,
}: Props) {
    const indexOf = (publicId: string) =>
        characters.findIndex((character) => character.publicId === publicId);
    const edges = relationships.map((relationship) => ({
        relationship,
        label: relationship.label,
        source: indexOf(relationship.sourcePublicId),
        target: indexOf(relationship.targetPublicId),
    }));
    const layout = layOut(characters.length, edges);

    return (
        <div className="overflow-x-auto rounded-xl border bg-card">
            <div
                className="relative mx-auto"
                style={{ width: layout.width, height: layout.height }}
            >
                <svg
                    aria-hidden
                    className="pointer-events-none absolute inset-0 size-full"
                >
                    {edges.map(({ relationship }, i) => (
                        <g
                            key={`${relationship.sourcePublicId}-${relationship.targetPublicId}`}
                            className={
                                relationship.changedHere
                                    ? 'text-primary'
                                    : 'text-muted-foreground'
                            }
                        >
                            <path
                                d={layout.edges[i].line}
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={relationship.changedHere ? 3 : 1}
                            />
                            <path
                                d={layout.edges[i].head}
                                fill="currentColor"
                            />
                        </g>
                    ))}
                </svg>
                <ul aria-label="登場している人物">
                    {characters.map((character, i) => (
                        <li
                            key={character.publicId}
                            className="absolute -translate-1/2"
                            style={{
                                left: layout.nodes[i].x,
                                top: layout.nodes[i].y,
                                ...nodeSize,
                            }}
                        >
                            <button
                                type="button"
                                aria-haspopup="dialog"
                                onClick={() =>
                                    onSelectCharacter(character.publicId)
                                }
                                className={cn(
                                    'size-full cursor-pointer rounded-lg border bg-background px-3 text-sm font-medium shadow-xs outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring',
                                    character.enteredHere && 'border-primary',
                                )}
                            >
                                <span className="line-clamp-2 wrap-anywhere">
                                    {character.name}
                                </span>
                            </button>
                            {character.enteredHere && (
                                <Badge className="pointer-events-none absolute -top-2.5 left-2">
                                    登場
                                </Badge>
                            )}
                        </li>
                    ))}
                </ul>
                {edges.length > 0 && (
                    <ul aria-label="登場している人物どうしの関係">
                        {edges.map(({ relationship, source, target }, i) => (
                            <li
                                key={`${relationship.sourcePublicId}-${relationship.targetPublicId}`}
                                className="absolute w-max max-w-28 -translate-1/2"
                                style={{
                                    left: layout.edges[i].label.x,
                                    top: layout.edges[i].label.y,
                                }}
                            >
                                <button
                                    type="button"
                                    aria-haspopup="dialog"
                                    aria-label={`${characters[source].name} → ${characters[target].name}「${relationship.label}」${relationship.changedHere ? '（この位置で変化）' : ''}を編集`}
                                    onClick={() =>
                                        onSelectRelationship(relationship)
                                    }
                                    className={cn(
                                        'block cursor-pointer rounded-md border bg-background px-2 py-1 text-xs outline-none hover:bg-accent focus-visible:ring-[3px] focus-visible:ring-ring',
                                        relationship.changedHere &&
                                            'border-primary font-medium',
                                    )}
                                >
                                    <span className="line-clamp-2 wrap-anywhere">
                                        {relationship.label}
                                    </span>
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}
