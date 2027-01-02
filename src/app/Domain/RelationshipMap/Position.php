<?php

namespace App\Domain\RelationshipMap;

use App\Domain\Structure\StructureUnitPublicId;

/**
 * 構成上の位置。物語の始まりか、ライン・シークエンス・シーンのどれか 1 つ
 */
readonly class Position
{
    private const START = 'start';

    /**
     * @param  string  $value  物語の始まりなら start、それ以外は単位の公開 ID
     */
    private function __construct(
        public PositionKind $kind,
        public string $value,
    ) {}

    public static function start(): self
    {
        return new self(PositionKind::Start, self::START);
    }

    public static function line(StructureUnitPublicId $publicId): self
    {
        return new self(PositionKind::Line, $publicId->value);
    }

    public static function sequence(StructureUnitPublicId $publicId): self
    {
        return new self(PositionKind::Sequence, $publicId->value);
    }

    public static function scene(StructureUnitPublicId $publicId): self
    {
        return new self(PositionKind::Scene, $publicId->value);
    }
}
