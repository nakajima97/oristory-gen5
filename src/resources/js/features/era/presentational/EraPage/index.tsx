import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import type { StoryNavItem } from '@/features/story/presentational/StoryNav';
import { StoryPageLayout } from '@/features/story/presentational/StoryPageLayout';

type Props = {
    storyTitle: string;
    storiesHref: string;
    navItems: StoryNavItem[];
    description: string;
    onDescriptionChange: (description: string) => void;
    errors: { description?: string };
    processing: boolean;
    onSubmit: () => void;
};

export function EraPage({
    storyTitle,
    storiesHref,
    navItems,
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
            <h1 className="text-xl font-medium">時代背景</h1>
            <form noValidate onSubmit={handleSubmit} className="grid gap-6">
                <div className="grid gap-2">
                    <Label htmlFor="era-description">説明</Label>
                    <Textarea
                        id="era-description"
                        name="description"
                        className="max-h-[60svh] min-h-48"
                        value={description}
                        onChange={(event) =>
                            onDescriptionChange(event.target.value)
                        }
                        aria-invalid={errors.description ? true : undefined}
                        aria-describedby={
                            errors.description
                                ? 'era-description-error'
                                : undefined
                        }
                    />
                    <InputError
                        id="era-description-error"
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
