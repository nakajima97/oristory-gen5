<?php

namespace App\Http\Controllers\Concerns;

trait ParsesStoryId
{
    private function parseStoryId(string $story): int
    {
        // ルートの制約で弾くと auth より先に 404 になり、未ログインでもログイン画面へ移動しなくなる
        $storyId = filter_var($story, FILTER_VALIDATE_INT);
        abort_if($storyId === false, 404);

        return $storyId;
    }
}
