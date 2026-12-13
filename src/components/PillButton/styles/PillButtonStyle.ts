import { useCallback, useMemo } from "react";
import { StyleSheet } from "react-native";

import { useThemedStyle } from "../../../hooks";
import { PillButtonAppearance, PillButtonSize } from "../types";

// Theme tokens only (plan D6): colours from `theme.colors`, sizes from
// `baseSize`, radii from `borderRadius`. The radius is a `borderRadius`
// multiple, not half the height, so it follows the theme's corner style.
export const usePillButtonStyles = (
  appearance: PillButtonAppearance,
  size: PillButtonSize,
  disabled: boolean
) => {
  const { styles, theme } = useThemedStyle(
    useCallback(
      (t) =>
        StyleSheet.create({
          container: {
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: t.size.baseSize * 4,
          },
          regular: {
            height: t.size.baseSize * 11,
            borderRadius: t.borderRadius * 3,
          },
          small: {
            height: t.size.baseSize * 7,
            borderRadius: t.borderRadius * 2,
          },
          filled: {
            backgroundColor: t.colors.foregroundHighContrast,
          },
          quiet: {
            backgroundColor: t.colors.backgroundOnPrimary,
          },
          plain: {},
          disabledFill: {
            backgroundColor: t.colors.foregroundLowContrast,
          },
          label: {
            textAlign: "center",
          },
        }),
      []
    )
  );

  const { colors } = theme;
  const filledLook = appearance === "filled" || (disabled && appearance !== "plain");
  const labelColor = filledLook
    ? colors.backgroundPrimary
    : colors.foregroundLowContrast;

  const containerStyle = useMemo(
    () => [
      styles.container,
      styles[size],
      styles[appearance],
      disabled && appearance !== "plain" && styles.disabledFill,
    ],
    [styles, size, appearance, disabled]
  );

  const labelStyle = useMemo(
    () => [styles.label, { color: labelColor }],
    [styles, labelColor]
  );

  return { containerStyle, labelStyle, labelColor };
};
