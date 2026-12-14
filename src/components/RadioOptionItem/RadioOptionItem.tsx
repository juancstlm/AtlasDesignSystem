import React from "react";
import { StyleProp, ViewStyle } from "react-native";

import { Option } from "../SelectInput/types";
import { OptionCard } from "../OptionCard";

/** @deprecated Use `OptionCardProps`. RadioOptionItem will be removed in 4.1. */
export type RadioOptionItemProps<T> = {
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
 * One radio option on its own: the bordered option the picker sheets list
 * (grey border, the accent when selected, a title and a subtitle, the ring on
 * the right). It is `OptionCard`'s radio; a list of them is laid out by the
 * caller, or by `OptionCardGroup`.
 *
 * @deprecated Use `OptionCard` (or `OptionCardGroup` for a list), which draws
 * the same option: `<OptionCard label={…} description={…} selected={…}
 * onPress={() => …} />`, with custom content as its children instead of
 * `renderItem`. RadioOptionItem will be removed in 4.1.
 */
export function RadioOptionItem<T>({
  option,
  onPress,
  renderItem,
  disabled,
  testID,
  containerStyle,
}: RadioOptionItemProps<T>) {
  return (
    <OptionCard
      testID={testID}
      variant="radio"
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

export default RadioOptionItem;
