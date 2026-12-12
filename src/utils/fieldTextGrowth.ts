import {
  ANIMATED_VALUE_TRANSLATE_Y_MULTIPLIER,
  LABEL_INTERPOLATION_OUTPUT_RANGE,
} from "../constants/animations";
import { AtlasTheme } from "../types";

export type FieldTextGrowth = {
  /** Points added to the field's single-line height. */
  height: number;
  /** Points the resting label moves down, so it stays centred in the taller box. */
  labelTop: number;
  /** The label's translateY over an empty field and over a value. */
  labelOutputRange: [number, number];
  /** The value's translateY once the label is raised. */
  valueTranslateY: number;
};

/**
 * How much the form fields (`TextInput`, `SelectInput`, `DateTimeInput`) grow
 * at the system font scale.
 *
 * React Native scales a label's and a value's font size and line height by the
 * font scale, but the field's box and offsets are fixed points. Above 1× the
 * raised label's line would run into the value's. Each line grows by
 * `lineHeight × (fontScale − 1)`, so the box grows by both lines, the resting
 * label moves down by half a value line (it stays centred), the raised label
 * keeps its top, and the value moves down by half a label line (it keeps the
 * same distance under the raised label and above the box's bottom).
 *
 * At a font scale of 1 or less nothing changes.
 */
export const getFieldTextGrowth = (
  theme: AtlasTheme,
  fontScale: number
): FieldTextGrowth => {
  const extra = Math.max(0, fontScale - 1);
  // The label keeps p1's line height while its font size shrinks to p2.
  const labelLineGrowth = theme.typography.p1.lineHeight * extra;
  const valueLineGrowth = theme.typography.p1.lineHeight * extra;
  const [resting, raised] = LABEL_INTERPOLATION_OUTPUT_RANGE;
  const labelTop = valueLineGrowth / 2;

  return {
    height: labelLineGrowth + valueLineGrowth,
    labelTop,
    labelOutputRange: [resting, raised - labelTop],
    valueTranslateY: ANIMATED_VALUE_TRANSLATE_Y_MULTIPLIER + labelLineGrowth / 2,
  };
};
