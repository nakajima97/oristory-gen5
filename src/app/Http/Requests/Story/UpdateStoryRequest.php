<?php

namespace App\Http\Requests\Story;

use App\Application\Story\UpdateStoryInput;
use Illuminate\Foundation\Http\FormRequest;

class UpdateStoryRequest extends FormRequest
{
    /**
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:100'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'title.required' => 'タイトルを入力してください',
            'title.string' => 'タイトルを入力してください',
            'title.max' => 'タイトルは100文字以内で入力してください',
        ];
    }

    public function toInput(string $publicId): UpdateStoryInput
    {
        return new UpdateStoryInput(
            userId: (int) $this->user()?->getAuthIdentifier(),
            publicId: $publicId,
            title: $this->string('title')->toString(),
        );
    }
}
