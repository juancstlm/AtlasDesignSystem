import { describe, expect, it } from "@jest/globals";

import { ATLAS_LIGHT } from "../themes";

import { getFieldTextGrowth } from "./fieldTextGrowth";

// The single-line field's layout, in points from the inside of its border,
// worked out the way Yoga lays it out: the box is `baseSize × 10` tall plus
// the growth, the label sits at `baseSize × 2.5` (plus the growth) and is
// moved by its translateY, the value's line is centred in the box and moved
// down by the value's translateY.
const layout = (fontScale: number) => {
  const theme = ATLAS_LIGHT;
  const { baseSize } = theme.size;
  const { p1, p2 } = theme.typography;
  const growth = getFieldTextGrowth(theme, fontScale);
  const box = baseSize * 10 + growth.height;
  const inner = box - theme.borderWidth * 2;
  const labelLine = p1.lineHeight * fontScale;
  const valueLine = p1.lineHeight * fontScale;
  const labelTop = baseSize * 2.5 + growth.labelTop;
  const [resting, raised] = growth.labelOutputRange;
  const raisedTop = labelTop + raised;
  const valueTop = (inner - valueLine) / 2 + growth.valueTranslateY;
  return {
    box,
    restingTop: labelTop + resting,
    restingCentre: labelTop + resting + labelLine / 2,
    innerCentre: inner / 2,
    raisedTop,
    raisedLineBottom: raisedTop + labelLine,
    valueTop,
    valueBottomGap: inner - (valueTop + valueLine),
    // Glyphs are about as tall as their font size and centred in the line.
    labelGlyphBottom: raisedTop + (labelLine + p2.fontSize * fontScale) / 2,
    valueGlyphTop: valueTop + (valueLine - p1.fontSize * fontScale) / 2,
  };
};

describe("getFieldTextGrowth", () => {
  it("changes nothing at a font scale of 1 or less", () => {
    for (const fontScale of [0.85, 1]) {
      expect(getFieldTextGrowth(ATLAS_LIGHT, fontScale)).toEqual({
        height: 0,
        labelTop: 0,
        labelOutputRange: [1, -10],
        valueTranslateY: 7,
      });
    }
  });

  it("grows the box by both lines' growth", () => {
    // baseSize 5, p1 line 20: 10 + 40 × scale.
    expect(layout(1).box).toBe(50);
    expect(layout(1.5).box).toBe(70);
    expect(layout(2).box).toBe(90);
  });

  it.each([1.5, 2, 3.12])(
    "keeps the raised label above the value at %p×",
    (fontScale) => {
      const today = layout(1);
      const grown = layout(fontScale);
      // The raised label keeps its top and the value starts right under the
      // raised label's line, as far below it as at 1×.
      expect(grown.raisedTop).toBe(today.raisedTop);
      expect(grown.valueTop - grown.raisedLineBottom).toBeCloseTo(
        today.valueTop - today.raisedLineBottom
      );
      expect(grown.valueTop).toBeCloseTo(20 * fontScale);
      expect(grown.labelGlyphBottom).toBeLessThan(grown.valueGlyphTop);
      // The value keeps its distance from the bottom of the box.
      expect(grown.valueBottomGap).toBeCloseTo(today.valueBottomGap);
    }
  );

  it("keeps the resting label centred", () => {
    for (const fontScale of [1.5, 2]) {
      const grown = layout(fontScale);
      const today = layout(1);
      expect(grown.restingCentre - grown.innerCentre).toBeCloseTo(
        today.restingCentre - today.innerCentre
      );
    }
  });

  it("overlapped before the growth", () => {
    // Today's fixed box at 2×, the case the growth fixes.
    const theme = ATLAS_LIGHT;
    const fontScale = 2;
    const line = theme.typography.p1.lineHeight * fontScale;
    const inner = 50 - theme.borderWidth * 2;
    const labelGlyphBottom =
      2.5 + (line + theme.typography.p2.fontSize * fontScale) / 2;
    const valueGlyphTop =
      (inner - line) / 2 + 7 + (line - theme.typography.p1.fontSize * fontScale) / 2;
    expect(labelGlyphBottom).toBeGreaterThan(valueGlyphTop);
  });
});
