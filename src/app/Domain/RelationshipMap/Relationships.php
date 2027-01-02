<?php

namespace App\Domain\RelationshipMap;

use App\Domain\Character\CharacterPublicId;

/**
 * ある時点で続いている関係の集まり。人物が登場しているかは問わない
 */
readonly class Relationships
{
    /**
     * @param  array<string, array<string, Relationship>>  $relationships  キーが関係元の公開 ID、その中のキーが関係先の公開 ID
     */
    private function __construct(private array $relationships) {}

    public static function none(): self
    {
        return new self([]);
    }

    /**
     * @param  list<RelationshipChange>  $changes  適用する順
     */
    public function apply(array $changes): self
    {
        $relationships = $this->relationships;

        foreach ($changes as $change) {
            $source = $change->direction->source->value;
            $target = $change->direction->target->value;

            if ($change->label === null) {
                unset($relationships[$source][$target]);
            } else {
                $relationships[$source][$target] = new Relationship($change->direction, $change->label);
            }
        }

        return new self($relationships);
    }

    /**
     * @return string|null その向きの関係がなければ null
     */
    public function labelOf(RelationshipDirection $direction): ?string
    {
        $relationship = $this->relationships[$direction->source->value][$direction->target->value] ?? null;

        return $relationship?->label;
    }

    /**
     * @param  list<CharacterPublicId>  $characterPublicIds
     * @return list<Relationship> 関係元が $characterPublicIds に並ぶ順、同じなら関係先が並ぶ順
     */
    public function inOrderOf(array $characterPublicIds): array
    {
        $ordered = [];

        foreach ($characterPublicIds as $source) {
            foreach ($characterPublicIds as $target) {
                $relationship = $this->relationships[$source->value][$target->value] ?? null;

                if ($relationship !== null) {
                    $ordered[] = $relationship;
                }
            }
        }

        return $ordered;
    }
}
