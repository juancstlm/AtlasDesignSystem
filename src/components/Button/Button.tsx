import React from "react";
import { ActivityIndicator, Pressable } from "react-native";

import { Text } from "../Text";

import { useButtonStyles } from "./styles/ButtonStyle";
import { ButtonProps } from "./types";

/**
 * The one Atlas button. `primary` for the main action, `secondary` for the
 * others, `destructive` for deleting, `plain` for text only; `regular` or
 * `small`. Two of them in a sheet footer share the row when each gets
 * `containerStyle={{ flex: 1 }}`.
 */
const Button = ({
  text,
  onPress,
  appearance = "primary",
  size = "regular",
  disabled = false,
  loading = false,
  testID,
  containerStyle,
  accessibilityLabel,
}: ButtonProps) => {
  const {
    containerStyle: buttonStyle,
    pressedStyle,
    labelStyle,
    labelColor,
  } = useButtonStyles(appearance, size, disabled);

  return (
    <Pressable
      testID={testID}
      style={({ pressed }) => [
        buttonStyle,
        pressed && pressedStyle,
        containerStyle,
      ]}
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
    </Pressable>
  );
};

export default Button;
