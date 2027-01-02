import type { FormEvent } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';

type CharacterData = App.Data.RelationshipMap.RelationshipMapCharacterData;

type Props = {
    open: boolean;
    /** 単位の概要。物語の始まりなら「物語の始まり」 */
    positionLabel: string;
    /** この位置で登場している人物 */
    characters: CharacterData[];
    /** 関係元の公開 ID。選んでいなければ空文字 */
    source: string;
    onSourceChange: (publicId: string) => void;
    /** 関係先の公開 ID。選んでいなければ空文字 */
    target: string;
    onTargetChange: (publicId: string) => void;
    label: string;
    onLabelChange: (label: string) => void;
    /** 選んだ向きにすでにある関係のラベル。なければ null */
    currentLabel: string | null;
    errors: { source?: string; target?: string; label?: string };
    processing: boolean;
    onSubmit: () => void;
    onClose: () => void;
};

type CharacterSelectProps = {
    id: string;
    label: string;
    characters: CharacterData[];
    value: string;
    onChange: (publicId: string) => void;
    error?: string;
    disabled: boolean;
};

function CharacterSelect({
    id,
    label,
    characters,
    value,
    onChange,
    error,
    disabled,
}: CharacterSelectProps) {
    return (
        <div className="grid min-w-0 gap-2">
            <Label htmlFor={id}>{label}</Label>
            <Select value={value} onValueChange={onChange} disabled={disabled}>
                <SelectTrigger
                    id={id}
                    className="w-full min-w-0 *:data-[slot=select-value]:block *:data-[slot=select-value]:truncate"
                    aria-invalid={error ? true : undefined}
                    aria-describedby={error ? `${id}-error` : undefined}
                >
                    <SelectValue placeholder="選んでください" />
                </SelectTrigger>
                <SelectContent className="max-w-(--radix-select-trigger-width)">
                    {characters.map(({ publicId, name }) => (
                        <SelectItem
                            key={publicId}
                            value={publicId}
                            className="wrap-anywhere"
                        >
                            {name}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <InputError id={`${id}-error`} message={error} />
        </div>
    );
}

export function AddRelationshipDialog({
    open,
    positionLabel,
    characters,
    source,
    onSourceChange,
    target,
    onTargetChange,
    label,
    onLabelChange,
    currentLabel,
    errors,
    processing,
    onSubmit,
    onClose,
}: Props) {
    const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!processing) {
            onSubmit();
        }
    };

    return (
        <Dialog
            open={open}
            onOpenChange={(nextOpen) => {
                if (!nextOpen && !processing) {
                    onClose();
                }
            }}
        >
            <DialogContent className="max-h-[calc(100svh-2rem)] overflow-y-auto">
                <form
                    noValidate
                    onSubmit={handleSubmit}
                    className="grid min-w-0 gap-6"
                >
                    <DialogHeader>
                        <DialogTitle>関係を追加</DialogTitle>
                        <DialogDescription className="line-clamp-3 wrap-anywhere">
                            「{positionLabel}」の変化として記録します。
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid items-start gap-4 sm:grid-cols-2">
                        <CharacterSelect
                            id="relationship-source"
                            label="誰から"
                            characters={characters}
                            value={source}
                            onChange={onSourceChange}
                            error={errors.source}
                            disabled={processing}
                        />
                        <CharacterSelect
                            id="relationship-target"
                            label="誰へ"
                            characters={characters.filter(
                                ({ publicId }) => publicId !== source,
                            )}
                            value={target}
                            onChange={onTargetChange}
                            error={errors.target}
                            disabled={processing}
                        />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="relationship-label">関係</Label>
                        <Input
                            id="relationship-label"
                            name="label"
                            autoComplete="off"
                            placeholder="例: 片思い"
                            aria-required
                            value={label}
                            onChange={(event) =>
                                onLabelChange(event.target.value)
                            }
                            aria-invalid={errors.label ? true : undefined}
                            aria-describedby={
                                errors.label
                                    ? 'relationship-label-error'
                                    : undefined
                            }
                        />
                        <InputError
                            id="relationship-label-error"
                            message={errors.label}
                        />
                    </div>
                    {currentLabel !== null && (
                        <p
                            role="status"
                            className="line-clamp-4 text-sm wrap-anywhere"
                        >
                            この向きの関係はすでにあります。追加すると、「
                            {currentLabel}」から変わります。
                        </p>
                    )}
                    <DialogFooter>
                        <Button
                            type="button"
                            variant="outline"
                            disabled={processing}
                            onClick={onClose}
                        >
                            キャンセル
                        </Button>
                        <Button type="submit" disabled={processing}>
                            {processing && <Spinner aria-hidden />}
                            追加
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
