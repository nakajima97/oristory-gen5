<?php

namespace App\Domain\RelationshipMap;

use App\Domain\Character\CharacterPublicId;

/**
 * ある時点で登場している人物の集まり
 */
readonly class PresentCharacters
{
    /**
     * @param  array<string, true>  $publicIds  キーが登場人物の公開 ID
     */
    private function __construct(private array $publicIds) {}

    public static function none(): self
    {
        return new self([]);
    }

    /**
     * @param  list<PresenceChange>  $changes  適用する順
     */
    public function apply(array $changes): self
    {
        $publicIds = $this->publicIds;

        foreach ($changes as $change) {
            if ($change->type->makesPresent()) {
                $publicIds[$change->characterPublicId->value] = true;
            } else {
                unset($publicIds[$change->characterPublicId->value]);
            }
        }

        return new self($publicIds);
    }

    public function contains(CharacterPublicId $publicId): bool
    {
        return isset($this->publicIds[$publicId->value]);
    }
}
