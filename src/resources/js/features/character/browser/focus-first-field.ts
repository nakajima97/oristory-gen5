/** names のうち、ページの一番上にある欄にフォーカスを移す */
export function focusFirstField(names: string[]): void {
    const fields = document.querySelectorAll<
        HTMLInputElement | HTMLTextAreaElement
    >('input[name], textarea[name]');

    Array.from(fields)
        .find((field) => names.includes(field.name))
        ?.focus();
}
