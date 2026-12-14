import { TextStyle, ViewStyle } from "react-native";

import { AtlasTheme } from "../../types";

/** `large`: a form field or a sheet's main choice, a full touch target. `small`: a switch beside a title. */
export type SegmentedControlSize = "small" | "large";
/** `fill`: as wide as the container, the options sharing it. `fit`: as wide as the labels. */
export type SegmentedControlWidth = "fill" | "fit";

/**
 * The control's whole height per size, in `baseSize` units: 35 pt and 45 pt
 * with the default theme.
 */
export const SEGMENT_HEIGHT: Record<SegmentedControlSize, number> = {
  small: 7,
  large: 9,
};

/**
 * The control's look, by fills alone (no outline, no primary colour): the
 * track takes `backgroundOnPrimary` and the selected option
 * `backgroundControl`, its label in the high-contrast text at p1's weight, the
 * others in low contrast.
 */
export const segmentStyle = (
  theme: AtlasTheme,
  size: SegmentedControlSize = "large"
) => {
  const b = theme.size.baseSize;
  // The gap between the track's edge and its options: the theme's border width.
  const padding = theme.borderWidth;
  return {
    /** The filled track holding the options. */
    track: {
      flexDirection: "row",
      padding,
      borderRadius: theme.borderRadius,
      backgroundColor: theme.colors.backgroundOnPrimary,
    } satisfies ViewStyle,
    /** An option as wide as its label (`width="fit"`). */
    segment: {
      minHeight: b * SEGMENT_HEIGHT[size] - padding * 2,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: b * (size === "large" ? 3 : 2),
      // Concentric with the track: its radius less the track's padding.
      borderRadius: Math.max(theme.borderRadius - padding, 0),
    } satisfies ViewStyle,
    /** What `width="fill"` adds: an equal share of the width; the narrow side padding leaves a long label room. */
    fillSegment: { flex: 1, paddingHorizontal: b } satisfies ViewStyle,
    /** The selected option's fill: on the option itself, or on the thumb that slides between options. */
    selectedSegment: {
      backgroundColor: theme.colors.backgroundControl,
    } satisfies ViewStyle,
    selectedLabel: {
      fontWeight: theme.typography.p1.fontWeight,
    } satisfies TextStyle,
  };
};

/** The `Text` category of an option's label: p1 in a large control, p2 in a small one. */
export const segmentLabelCategory = (
  size: SegmentedControlSize
): "p1" | "p2" => (size === "large" ? "p1" : "p2");

/** An option's label contrast: the theme's high-contrast text when selected, low contrast otherwise. */
export const segmentLabelContrast = (selected: boolean): "low" | undefined =>
  selected ? undefined : "low";
