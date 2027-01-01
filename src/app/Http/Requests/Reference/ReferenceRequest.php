<?php

namespace App\Http\Requests\Reference;

use Illuminate\Foundation\Http\FormRequest;

abstract class ReferenceRequest extends FormRequest
{
    /**
     * @return array<string, list<string>>
     */
    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'max:255'],
            'author' => ['nullable', 'string', 'max:255'],
            'source' => ['nullable', 'string', 'max:2000'],
            'memo' => ['nullable', 'string', 'max:10000'],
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
            'title.max' => 'タイトルは255文字以内で入力してください',
            'author.max' => '著者は255文字以内で入力してください',
            'source.max' => '出典は2,000文字以内で入力してください',
            'memo.max' => 'メモは10,000文字以内で入力してください',
        ];
    }

    protected function userId(): int
    {
        return (int) $this->user()?->getAuthIdentifier();
    }

    protected function referenceTitle(): string
    {
        return $this->string('title')->toString();
    }

    protected function referenceAuthor(): ?string
    {
        return $this->filled('author') ? $this->string('author')->toString() : null;
    }

    protected function referenceSource(): ?string
    {
        return $this->filled('source') ? $this->string('source')->toString() : null;
    }

    protected function referenceMemo(): ?string
    {
        return $this->filled('memo') ? $this->string('memo')->toString() : null;
    }
}
