<?php

use App\Domain\Character\CharacterPublicId;
use App\Domain\RelationshipMap\RelationshipDirection;

function relationshipDirection(string $source, string $target): RelationshipDirection
{
    return new RelationshipDirection(
        new CharacterPublicId(str_pad($source, CharacterPublicId::LENGTH, '0')),
        new CharacterPublicId(str_pad($target, CharacterPublicId::LENGTH, '0')),
    );
}

test('関係元と関係先の両方が同じときだけ、同じ向きになる', function (string $source, string $target, bool $expected) {
    expect(relationshipDirection('a', 'b')->equals(relationshipDirection($source, $target)))->toBe($expected);
})->with([
    '同じ組' => ['a', 'b', true],
    '反対の向き' => ['b', 'a', false],
    '関係元だけが同じ' => ['a', 'c', false],
    '関係先だけが同じ' => ['c', 'b', false],
]);

test('同じ人物どうしの向きは作れない', function () {
    expect(fn () => relationshipDirection('a', 'a'))->toThrow(InvalidArgumentException::class);
});
