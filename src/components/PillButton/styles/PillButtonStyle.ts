import { useCallback, useMemo } from "react";
import { StyleSheet } from "react-native";

import { useThemedStyle } from "../../../hooks";
import { PillButtonAppearance, PillButtonSize } from "../types";

// Theme tokens only (plan D6): colours from `theme.colors`, sizes from
// `baseSize`, radii from `borderRadius`. The radius is a `borderRadius`
// multiple, not half the height, so it follows the theme's corner style.

/**
 * A disabled pill keeps its own colours and fades, so filled, quiet and plain
 * stay distinguishable when disabled. Opacity is not a colour, size or radius.
 */
const DISABLED_OPACITY = 0.4;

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
          // Outlined in the grey border token (as OptionCard), so it shows on
          // a light page, a dark page and the glass sheet alike.
          quiet: {
            borderWidth: t.borderWidth / 2,
            borderColor: t.colors.border,
          },
          plain: {},
          disabled: {
            opacity: DISABLED_OPACITY,
          },
          label: {
            textAlign: "center",
          },
        }),
      []
    )
  );

  const { colors } = theme;
  const labelColor =
    appearance === "filled"
      ? colors.backgroundPrimary
      : colors.foregroundLowContrast;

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

  return { containerStyle, labelStyle, labelColor };
};
