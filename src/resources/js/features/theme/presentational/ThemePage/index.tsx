import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import type { StoryNavItem } from '@/features/story/presentational/StoryNav';
import { StoryPageLayout } from '@/features/story/presentational/StoryPageLayout';

type Props = {
    storyTitle: string;
    storiesHref: string;
    navItems: StoryNavItem[];
    summary: string;
    onSummaryChange: (summary: string) => void;
    description: string;
    onDescriptionChange: (description: string) => void;
    errors: { summary?: string; description?: string };
    processing: boolean;
    onSubmit: () => void;
};

export function ThemePage({
    storyTitle,
    storiesHref,
    navItems,
    summary,
    onSummaryChange,
    description,
    onDescriptionChange,
    errors,
    processing,
    onSubmit,
}: Props) {
    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (processing) {
            return;
        }

        onSubmit();
    };

    return (
        <StoryPageLayout
            backLink={{ href: storiesHref, label: '作品一覧に戻る' }}
            navItems={navItems}
            storyTitle={storyTitle}
        >
            <h1 className="text-xl font-medium">テーマ</h1>
            <form noValidate onSubmit={handleSubmit} className="grid gap-6">
                <div className="grid gap-2">
                    <Label htmlFor="theme-summary">一言でのまとめ</Label>
                    <Input
                        id="theme-summary"
                        name="summary"
                        autoComplete="off"
                        value={summary}
                        onChange={(event) =>
                            onSummaryChange(event.target.value)
                        }
                        aria-invalid={errors.summary ? true : undefined}
                        aria-describedby={
                            errors.summary ? 'theme-summary-error' : undefined
                        }
                    />
                    <InputError
                        id="theme-summary-error"
                        message={errors.summary}
                    />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="theme-description">詳しい説明</Label>
                    <Textarea
                        id="theme-description"
                        name="description"
                        className="max-h-[60svh] min-h-48"
                        value={description}
                        onChange={(event) =>
                            onDescriptionChange(event.target.value)
                        }
                        aria-invalid={errors.description ? true : undefined}
                        aria-describedby={
                            errors.description
                                ? 'theme-description-error'
                                : undefined
                        }
                    />
                    <InputError
                        id="theme-description-error"
                        message={errors.description}
                    />
                </div>
                <Button
                    type="submit"
                    disabled={processing}
                    className="justify-self-start"
                >
                    {processing && <Spinner aria-hidden />}
                    保存
                </Button>
            </form>
        </StoryPageLayout>
    );
}
