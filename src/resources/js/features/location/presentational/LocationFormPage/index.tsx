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
    heading: string;
    submitLabel: string;
    storyTitle: string;
    locationsHref: string;
    navItems: StoryNavItem[];
    name: string;
    onNameChange: (name: string) => void;
    description: string;
    onDescriptionChange: (description: string) => void;
    errors: { name?: string; description?: string };
    processing: boolean;
    onSubmit: () => void;
};

export function LocationFormPage({
    heading,
    submitLabel,
    storyTitle,
    locationsHref,
    navItems,
    name,
    onNameChange,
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
            backLink={{ href: locationsHref, label: '舞台一覧に戻る' }}
            navItems={navItems}
            storyTitle={storyTitle}
        >
            <h1 className="text-xl font-medium">{heading}</h1>
            <form noValidate onSubmit={handleSubmit} className="grid gap-6">
                <div className="grid gap-2">
                    <Label htmlFor="location-name">名前</Label>
                    <Input
                        id="location-name"
                        name="name"
                        autoComplete="off"
                        aria-required
                        value={name}
                        onChange={(event) => onNameChange(event.target.value)}
                        aria-invalid={errors.name ? true : undefined}
                        aria-describedby={
                            errors.name ? 'location-name-error' : undefined
                        }
                    />
                    <InputError
                        id="location-name-error"
                        message={errors.name}
                    />
                </div>
                <div className="grid gap-2">
                    <Label htmlFor="location-description">説明</Label>
                    <Textarea
                        id="location-description"
                        name="description"
                        className="max-h-[60svh] min-h-48"
                        value={description}
                        onChange={(event) =>
                            onDescriptionChange(event.target.value)
                        }
                        aria-invalid={errors.description ? true : undefined}
                        aria-describedby={
                            errors.description
                                ? 'location-description-error'
                                : undefined
                        }
                    />
                    <InputError
                        id="location-description-error"
                        message={errors.description}
                    />
                </div>
                <Button
                    type="submit"
                    disabled={processing}
                    className="justify-self-start"
                >
                    {processing && <Spinner aria-hidden />}
                    {submitLabel}
                </Button>
            </form>
        </StoryPageLayout>
    );
}
