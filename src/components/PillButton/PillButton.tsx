import React from "react";
import { ActivityIndicator, TouchableOpacity } from "react-native";

import { Text } from "../Text";

import { usePillButtonStyles } from "./styles/PillButtonStyle";
import { PillButtonProps } from "./types";

/**
 * A rounded action button: `filled` for the main action, `quiet` and `plain`
 * for the others. Two of them in a sheet footer share the row when each gets
 * `containerStyle={{ flex: 1 }}`.
 */
const PillButton = ({
  text,
  onPress,
  appearance = "filled",
  size = "regular",
  disabled = false,
  loading = false,
  testID,
  containerStyle,
  accessibilityLabel,
}: PillButtonProps) => {
  const {
    containerStyle: pillStyle,
    labelStyle,
    labelColor,
  } = usePillButtonStyles(appearance, size, disabled);

  return (
    <TouchableOpacity
      testID={testID}
      style={[pillStyle, containerStyle]}
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? text}
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
    >
      {loading ? (
        <ActivityIndicator
          testID={testID ? `${testID}-loading` : undefined}
          size="small"
          color={labelColor}
        />
      ) : (
        <Text
          category={size === "regular" ? "h3" : "p1"}
          style={labelStyle}
          numberOfLines={1}
        >
          {text}
        </Text>
      )}
    </TouchableOpacity>
  );
};

export default PillButton;
