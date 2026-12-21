<?php

namespace App\Http\Requests\Story;

use App\Application\Story\CreateStoryInput;
use Illuminate\Foundation\Http\FormRequest;

class StoreStoryRequest extends FormRequest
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

    public function toInput(): CreateStoryInput
    {
        return new CreateStoryInput(
            userId: (int) $this->user()?->getAuthIdentifier(),
            title: $this->string('title')->toString(),
        );
    }
}
