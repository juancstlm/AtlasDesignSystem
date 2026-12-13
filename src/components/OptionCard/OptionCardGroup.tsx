import React, { useCallback } from "react";
import { StyleSheet, View } from "react-native";

import { useThemedStyle } from "../../hooks";

import OptionCard from "./OptionCard";
import { OptionCardGroupProps } from "./types";

/**
 * A column of `OptionCard`s. `variant="radio"` (default) picks one `value`;
 * `variant="checkbox"` toggles options in and out of `values`.
 */
function OptionCardGroup<T>(props: OptionCardGroupProps<T>) {
  const { options, testID, containerStyle } = props;
  const { styles } = useStyles();
  const isCheckbox = props.variant === "checkbox";

  const isSelected = (value: T) =>
    props.variant === "checkbox"
      ? props.values.includes(value)
      : props.value === value;

  const onPressOption = (value: T) => {
    if (props.variant === "checkbox") {
      props.onChange(
        props.values.includes(value)
          ? props.values.filter((v) => v !== value)
          : [...props.values, value]
      );
    } else {
      props.onChange(value);
    }
  };

  return (
    <View
      testID={testID}
      accessibilityRole={isCheckbox ? undefined : "radiogroup"}
      style={[styles.group, containerStyle]}
    >
      {options.map((option, index) => (
        <OptionCard
          key={index}
          testID={testID ? `${testID}-${index}` : undefined}
          variant={isCheckbox ? "checkbox" : "radio"}
          label={option.label}
          description={option.description}
          disabled={option.disabled}
          selected={isSelected(option.value)}
          onPress={() => onPressOption(option.value)}
        />
      ))}
    </View>
  );
}

export default OptionCardGroup;

const useStyles = () =>
  useThemedStyle(
    useCallback(
      (t) =>
        StyleSheet.create({
          group: {
            gap: t.size.baseSize * 2,
          },
        }),
      []
    )
  );
