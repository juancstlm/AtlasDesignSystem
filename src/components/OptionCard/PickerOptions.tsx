import React, { useEffect, useState } from "react";

import { Option } from "../SelectInput/types";

import OptionCardGroup from "./OptionCardGroup";

/**
 * Shared by the picker sheets (RadioOptionInput, SelectInput,
 * CheckboxOptionInput): what the user has picked in the open sheet but not
 * saved yet. It starts from the saved options each time the sheet opens, so
 * Cancel, a swipe down or a tap outside throws it away.
 */
export const useOptionsDraft = <T,>(options: Option<T>[], open: boolean) => {
  const saved = () => options.filter((o) => o.selected).map((o) => o.value);
  const [draft, setDraft] = useState<T[]>(saved);
  useEffect(() => {
    if (open) {
      setDraft(saved());
    }
    // Only on opening: the options don't change under an open sheet.
  }, [open]);
  return [draft, setDraft] as const;
};

type PickerOptionsProps<T> = {
  options: Option<T>[];
  draft: T[];
  setDraft: (draft: T[]) => void;
  multiple?: boolean;
  renderOption?: (
    option: Option<T>,
    onPress: (option: Option<T>) => void
  ) => React.ReactNode;
  testID?: string;
};

/**
 * The sheet's options as option cards (radio, or checkbox when `multiple`),
 * or the caller's `renderOption` rows, which see the draft in `selected`.
 */
export function PickerOptions<T>({
  options,
  draft,
  setDraft,
  multiple = false,
  renderOption,
  testID,
}: PickerOptionsProps<T>) {
  const toggle = (value: T) =>
    setDraft(
      draft.includes(value)
        ? draft.filter((v) => v !== value)
        : [...draft, value]
    );
  const pick = (value: T) => (multiple ? toggle(value) : setDraft([value]));

  if (renderOption) {
    return (
      <>
        {options.map((option) =>
          renderOption({ ...option, selected: draft.includes(option.value) }, (o) =>
            pick(o.value)
          )
        )}
      </>
    );
  }

  const cards = options.map(({ value, label, description, disabled }) => ({
    value,
    label,
    description,
    disabled,
  }));
  return multiple ? (
    <OptionCardGroup<T>
      variant="checkbox"
      testID={testID}
      options={cards}
      values={draft}
      onChange={setDraft}
    />
  ) : (
    <OptionCardGroup<T>
      testID={testID}
      options={cards}
      value={draft[0]}
      onChange={pick}
    />
  );
}
