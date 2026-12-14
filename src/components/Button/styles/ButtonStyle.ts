import { useCallback, useMemo } from "react";
import { StyleSheet } from "react-native";

import { useThemedStyle } from "../../../hooks";
import { AtlasTheme } from "../../../types";
import { ButtonAppearance, ButtonSize } from "../types";

// Theme tokens only: colours from `theme.colors`, sizes from `baseSize`, and
// the theme's `borderRadius` as is, like TextInput and SegmentedControl.

/**
 * A disabled button keeps its own colours and fades, so each appearance stays
 * recognisable when disabled. Opacity is not a colour, size or radius.
 */
export const BUTTON_DISABLED_OPACITY = 0.4;
/** Pressed feedback: an instant dim, no animation. */
export const BUTTON_PRESSED_OPACITY = 0.6;

const labelColorFor = (
  colors: AtlasTheme["colors"],
  appearance: ButtonAppearance
) => {
  switch (appearance) {
    case "primary":
      return colors.foregroundOnPrimary;
    case "destructive":
      return colors.secondaryNegative;
    default:
      return colors.foregroundPrimary;
  }
};

export const useButtonStyles = (
  appearance: ButtonAppearance = "primary",
  size: ButtonSize = "regular",
  disabled: boolean = false
) => {
  const { styles, theme } = useThemedStyle(
    useCallback(
      (t) =>
        StyleSheet.create({
          container: {
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: t.size.baseSize * 4,
            borderRadius: t.borderRadius,
          },
          regular: { height: t.size.baseSize * 11 },
          small: { height: t.size.baseSize * 7 },
          primary: { backgroundColor: t.colors.primary },
          // The control fill, as the SegmentedControl track: the label
          // carries the meaning.
          secondary: { backgroundColor: t.colors.backgroundControl },
          destructive: { backgroundColor: t.colors.backgroundControl },
          plain: {},
          disabled: { opacity: BUTTON_DISABLED_OPACITY },
          pressed: { opacity: BUTTON_PRESSED_OPACITY },
          label: { textAlign: "center" },
        }),
      []
    )
  );

  const labelColor = labelColorFor(theme.colors, appearance);

  const containerStyle = useMemo(
    () => [
      styles.container,
      styles[size],
      styles[appearance],
      disabled && styles.disabled,
    ],
    [styles, size, appearance, disabled]
  );

  const labelStyle = useMemo(
    () => [styles.label, { color: labelColor }],
    [styles, labelColor]
  );

  return {
    containerStyle,
    pressedStyle: styles.pressed,
    labelStyle,
    labelColor,
  };
};
