import { Link } from '@inertiajs/react';
import { ArrowLeft } from 'lucide-react';
import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import {
    StoryNav,
    type StoryNavItem,
} from '@/features/story/presentational/StoryNav';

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
        <div className="mx-auto flex min-h-svh w-full max-w-5xl flex-col gap-6 p-6 md:p-10">
            <Link
                href={locationsHref}
                className="inline-flex items-center gap-1 self-start rounded-sm text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
                <ArrowLeft aria-hidden className="size-4" />
                舞台一覧に戻る
            </Link>
            <main className="grid grid-cols-1 gap-6 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-x-10 md:gap-y-2">
                <p className="text-sm wrap-anywhere text-muted-foreground md:col-start-2">
                    {storyTitle}
                </p>
                <div className="md:col-start-1 md:row-span-2 md:row-start-1">
                    <StoryNav items={navItems} />
                </div>
                <div className="flex flex-col gap-6 md:col-start-2">
                    <h1 className="text-xl font-medium">{heading}</h1>
                    <form
                        noValidate
                        onSubmit={handleSubmit}
                        className="grid gap-6"
                    >
                        <div className="grid gap-2">
                            <Label htmlFor="location-name">名前</Label>
                            <Input
                                id="location-name"
                                name="name"
                                autoComplete="off"
                                aria-required
                                value={name}
                                onChange={(event) =>
                                    onNameChange(event.target.value)
                                }
                                aria-invalid={errors.name ? true : undefined}
                                aria-describedby={
                                    errors.name
                                        ? 'location-name-error'
                                        : undefined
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
                                aria-invalid={
                                    errors.description ? true : undefined
                                }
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
                </div>
            </main>
        </div>
    );
}
