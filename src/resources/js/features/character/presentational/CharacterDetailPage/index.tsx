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

export type CharacterField = Exclude<
    keyof App.Data.Character.CharacterData,
    'publicId'
>;

type Props = {
    heading: string;
    submitLabel: string;
    storyTitle: string;
    charactersHref: string;
    navItems: StoryNavItem[];
    values: Record<CharacterField, string>;
    onValueChange: (field: CharacterField, value: string) => void;
    errors: Partial<Record<CharacterField, string>>;
    processing: boolean;
    onSubmit: () => void;
};

const textFields: {
    field: Exclude<CharacterField, 'name'>;
    label: string;
    hint?: string;
}[] = [
    { field: 'ageAndAppearance', label: '年齢・外見' },
    { field: 'personality', label: '性格' },
    { field: 'goal', label: '目的', hint: '何を求めているか' },
    { field: 'motivation', label: '動機', hint: 'なぜそれを求めるか' },
    { field: 'flaw', label: '欠点・弱点' },
    { field: 'secret', label: '秘密' },
    { field: 'backstory', label: '背景・過去' },
    { field: 'speechStyle', label: '口調' },
    { field: 'memo', label: '自由メモ' },
];

export function CharacterDetailPage({
    heading,
    submitLabel,
    storyTitle,
    charactersHref,
    navItems,
    values,
    onValueChange,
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
                href={charactersHref}
                className="inline-flex items-center gap-1 self-start rounded-sm text-sm text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
                <ArrowLeft aria-hidden className="size-4" />
                登場人物一覧に戻る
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
                            <Label htmlFor="character-name">名前</Label>
                            <Input
                                id="character-name"
                                name="name"
                                autoComplete="off"
                                aria-required
                                className="scroll-my-24"
                                value={values.name}
                                onChange={(event) =>
                                    onValueChange('name', event.target.value)
                                }
                                aria-invalid={errors.name ? true : undefined}
                                aria-describedby={
                                    errors.name
                                        ? 'character-name-error'
                                        : undefined
                                }
                            />
                            <InputError
                                id="character-name-error"
                                message={errors.name}
                            />
                        </div>
                        {textFields.map(({ field, label, hint }) => {
                            const id = `character-${field}`;
                            const error = errors[field];
                            const describedBy = [
                                hint && `${id}-hint`,
                                error && `${id}-error`,
                            ]
                                .filter(Boolean)
                                .join(' ');

                            return (
                                <div key={field} className="grid gap-2">
                                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                                        <Label htmlFor={id}>{label}</Label>
                                        {hint && (
                                            <p
                                                id={`${id}-hint`}
                                                className="text-sm text-muted-foreground"
                                            >
                                                {hint}
                                            </p>
                                        )}
                                    </div>
                                    <Textarea
                                        id={id}
                                        name={field}
                                        className="max-h-[40svh] min-h-20 scroll-my-24"
                                        value={values[field]}
                                        onChange={(event) =>
                                            onValueChange(
                                                field,
                                                event.target.value,
                                            )
                                        }
                                        aria-invalid={error ? true : undefined}
                                        aria-describedby={
                                            describedBy || undefined
                                        }
                                    />
                                    <InputError
                                        id={`${id}-error`}
                                        message={error}
                                    />
                                </div>
                            );
                        })}
                        <div className="sticky bottom-0 border-t bg-background py-4">
                            <Button type="submit" disabled={processing}>
                                {processing && <Spinner aria-hidden />}
                                {submitLabel}
                            </Button>
                        </div>
                    </form>
                </div>
            </main>
        </div>
    );
}
