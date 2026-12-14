import { describe, expect, it } from "@jest/globals";

import { AtlasTheme } from "../types";

import { ATLAS_DARK, ATLAS_LIGHT } from ".";

// WCAG 2 relative luminance and contrast ratio.
const luminance = (hex: string) => {
  const h = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const lin = (c: number) =>
    c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const hue = (hex: string) => {
  const h = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  if (d === 0) return NaN;
  let deg =
    max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  deg *= 60;
  return deg < 0 ? deg + 360 : deg;
};

const THEMES: [string, AtlasTheme, boolean][] = [
  ["ATLAS_LIGHT", ATLAS_LIGHT, false],
  ["ATLAS_DARK", ATLAS_DARK, true],
];

describe.each(THEMES)("%s", (_name, theme, dark) => {
  const c = theme.colors;
  const surfaces = {
    page: c.backgroundPrimary,
    card: c.backgroundOnPrimary,
    control: c.backgroundControl,
  };

  it("is a light or dark theme by its page colour, with the matching keyboard", () => {
    expect(luminance(c.backgroundPrimary) < 0.2).toBe(dark);
    expect(theme.isDarkTheme).toBe(dark);
    expect(theme.keyboardAppearance).toBe(dark ? "dark" : "light");
  });

  it("draws cards darker than the page in Light, lighter in Dark (owner's rule)", () => {
    const card = luminance(c.backgroundOnPrimary);
    const page = luminance(c.backgroundPrimary);
    const control = luminance(c.backgroundControl);
    if (dark) {
      expect(card).toBeGreaterThan(page);
      expect(control).toBeGreaterThan(card);
    } else {
      expect(card).toBeLessThan(page);
      expect(control).toBeLessThan(card);
    }
  });

  it("stacks its fills page, card, control, each standing off the one under it", () => {
    expect(contrast(c.backgroundOnPrimary, c.backgroundPrimary)).toBeGreaterThan(1.05);
    expect(contrast(c.backgroundControl, c.backgroundOnPrimary)).toBeGreaterThan(1.2);
  });

  it.each(Object.keys(surfaces))(
    "keeps text readable on the %s fill",
    (surface) => {
      const fill = surfaces[surface as keyof typeof surfaces];
      expect(contrast(c.foregroundHighContrast, fill)).toBeGreaterThanOrEqual(7);
      expect(contrast(c.foreground, fill)).toBeGreaterThanOrEqual(4.5);
      // Low contrast is for secondary text: AA on the page and cards, large
      // text level on a control.
      expect(contrast(c.foregroundLowContrast, fill)).toBeGreaterThanOrEqual(
        surface === "control" ? 3 : 4.5
      );
    }
  );

  it("keeps coloured text readable on the page and cards", () => {
    for (const fill of [c.backgroundPrimary, c.backgroundOnPrimary]) {
      for (const text of [
        c.foregroundPrimary,
        c.foregroundNegative,
        c.secondaryPositive,
        c.secondaryNegative,
        c.secondaryWarning,
      ]) {
        expect(contrast(text, fill)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("puts a readable label on a primary fill", () => {
    // Button labels are semibold 15 pt and up: the large-text level.
    expect(contrast(c.foregroundOnPrimary, c.primary)).toBeGreaterThanOrEqual(3);
  });

  it("makes secondaryPositive a green and secondaryNegative a red", () => {
    const positive = hue(c.secondaryPositive);
    expect(positive).toBeGreaterThanOrEqual(90);
    expect(positive).toBeLessThanOrEqual(160);
    const negative = hue(c.secondaryNegative);
    expect(negative >= 345 || negative <= 15).toBe(true);
    expect(c.foregroundNegative).toBe(c.secondaryNegative);
  });

  it("keeps primary apart from the status colours", () => {
    for (const status of [c.secondaryPositive, c.secondaryNegative]) {
      const gap = Math.abs(hue(c.primary) - hue(status));
      expect(Math.min(gap, 360 - gap)).toBeGreaterThan(60);
    }
  });

  it("draws outlines that show on the page and cards", () => {
    expect(contrast(c.border, c.backgroundPrimary)).toBeGreaterThanOrEqual(1.9);
    expect(contrast(c.border, c.backgroundOnPrimary)).toBeGreaterThanOrEqual(1.9);
  });

  it("uses the system font, 16 pt corners and the 5 pt grid", () => {
    expect(theme.borderRadius).toBe(16);
    expect(theme.size.baseSize).toBe(5);
    for (const style of Object.values(theme.typography)) {
      expect(style.fontFamily).toBe("System");
    }
  });

  it("steps its type sizes down from h1xl to p3, with line heights that fit", () => {
    const t = theme.typography;
    const sizes = [t.h1xl, t.h1, t.h2, t.h3, t.p1, t.p2, t.p3].map(
      (s) => s.fontSize
    );
    expect(sizes).toEqual([...sizes].sort((a, b) => b - a));
    expect(new Set(sizes).size).toBe(sizes.length);
    for (const style of Object.values(t)) {
      expect(style.lineHeight).toBeGreaterThan(style.fontSize);
    }
    // Small text never drops to a hairline weight.
    for (const style of [t.p2, t.p3]) {
      expect(Number(style.fontWeight)).toBeGreaterThanOrEqual(400);
    }
  });
});

describe("ATLAS_LIGHT and ATLAS_DARK", () => {
  it("share sizes, corners and type, so a component lays out the same in both", () => {
    expect(ATLAS_DARK.size).toEqual(ATLAS_LIGHT.size);
    expect(ATLAS_DARK.borderRadius).toBe(ATLAS_LIGHT.borderRadius);
    expect(ATLAS_DARK.borderWidth).toBe(ATLAS_LIGHT.borderWidth);
    expect(ATLAS_DARK.typography).toEqual(ATLAS_LIGHT.typography);
  });
});
