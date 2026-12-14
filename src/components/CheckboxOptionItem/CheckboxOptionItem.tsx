import React from "react";
import { StyleProp, ViewStyle } from "react-native";

import { Option } from "../SelectInput/types";
import { OptionCard } from "../OptionCard";

export type CheckboxOptionItemProps<T> = {
  /** `label` is the title, `description` the subtitle under it. */
  option: Option<T>;
  disabled?: boolean;
  onPress?: (value: T) => void;
  /** Drawn in place of the title and subtitle (a swatch, a pill). */
  renderItem?: (option: Option<T>) => React.ReactNode;
  testID?: string;
  containerStyle?: StyleProp<ViewStyle>;
};

/**
 * One checkbox option on its own: the bordered option the Checkbox picker
 * sheet lists (grey border, the accent when checked, a title and a subtitle,
 * the checkbox on the right). It is `OptionCard`'s checkbox; a list of them is
 * laid out by the caller, or by `OptionCardGroup variant="checkbox"`.
 */
export default function CheckboxOptionItem<T>({
  option,
  onPress,
  renderItem,
  disabled,
  testID,
  containerStyle,
}: CheckboxOptionItemProps<T>) {
  return (
    <OptionCard
      testID={testID}
      variant="checkbox"
      label={option.label}
      description={option.description}
      selected={option.selected}
      disabled={disabled || option.disabled}
      onPress={onPress ? () => onPress(option.value) : undefined}
      containerStyle={containerStyle}
    >
      {renderItem?.(option)}
    </OptionCard>
  );
}
