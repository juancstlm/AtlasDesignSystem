export type Option<T> = {
    value: T;
    label: string;
    selected: boolean;
    /** A low-contrast line under the label, on the option's card in the sheet. */
    description?: string;
    /** Shown faded in the sheet, and can't be picked. */
    disabled?: boolean;
};