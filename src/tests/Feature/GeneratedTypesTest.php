<?php

test('generated.d.ts が app/Data から生成したものと一致する', function () {
    $path = resource_path('js/generated/generated.d.ts');
    $committed = file_get_contents($path);

    try {
        $this->artisan('typescript:transform')->assertSuccessful();

        expect(file_get_contents($path))->toBe($committed);
    } finally {
        file_put_contents($path, $committed);
    }
});
