<?php

namespace App\Domain\Structure;

/**
 * 同じ親の中の単位の並び
 */
readonly class SiblingOrder
{
    /**
     * @param  list<int>  $ids  時系列の順
     */
    public function __construct(public array $ids) {}

    /**
     * 並びに無い単位は、別の親から移ってきたものとして加える
     *
     * @param  int|null  $afterId  すぐ前に来る単位。先頭に置くときは null
     * @return self|null $afterId が、この並びの中のほかの単位でなければ null
     */
    public function place(int $id, ?int $afterId): ?self
    {
        $others = array_values(array_filter($this->ids, fn (int $other): bool => $other !== $id));

        if ($afterId === null) {
            return new self([$id, ...$others]);
        }

        $afterIndex = array_search($afterId, $others, true);

        if ($afterIndex === false) {
            return null;
        }

        array_splice($others, $afterIndex + 1, 0, [$id]);

        return new self($others);
    }
}
