<?php

namespace App\Domain\RelationshipMap;

use InvalidArgumentException;

/**
 * URL とブラウザに渡すデータで関係の変化の記録を指す、推測できないランダムな値
 */
readonly class RelationshipChangePublicId
{
    public const LENGTH = 21;

    public function __construct(public string $value)
    {
        if (! self::isValid($value)) {
            throw new InvalidArgumentException('関係の変化の記録の公開 ID は半角英数字 '.self::LENGTH.' 文字');
        }
    }

    public static function tryFrom(string $value): ?self
    {
        return self::isValid($value) ? new self($value) : null;
    }

    // DB の比較だけに任せない。ascii_bin は末尾の空白を無視して一致させ、ASCII 以外の文字との比較はエラーになりうるため
    private static function isValid(string $value): bool
    {
        return preg_match('/\A[A-Za-z0-9]{'.self::LENGTH.'}\z/', $value) === 1;
    }
}
