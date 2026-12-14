import { afterEach, beforeEach, describe, expect, it, jest } from "@jest/globals";
import { ReactElement } from "react";
import { StyleSheet, TextStyle, ViewStyle } from "react-native";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { getAnimatedStyle } from "react-native-reanimated";

import { ThemeContext } from "../../context";
import { ATLAS_LIGHT } from "../../themes";
import { AtlasTheme } from "../../types";
import { DEFAULT_TIMING_CONFIG } from "../../constants/animations";

import OptionCard, { OPTION_DISABLED_OPACITY } from "./OptionCard";
import { OptionCardProps } from "./types";

// Every colour token is unique, and the scale values are odd primes, so a
// style value can only match a token if it was read from that token.
const THEME: AtlasTheme = {
  ...ATLAS_LIGHT,
  size: { baseSize: 7 },
  borderRadius: 13,
  borderWidth: 3,
  colors: {
    primary: "#000001",
    primaryLowContrast: "#000002",
    secondaryPositive: "#000003",
    secondaryNegative: "#000004",
    secondaryWarning: "#000005",
    foreground: "#000006",
    foregroundHighContrast: "#000007",
    foregroundLowContrast: "#000008",
    foregroundPrimary: "#000009",
    foregroundNegative: "#00000a",
    foregroundOnPrimary: "#00000b",
    border: "#00000c",
    borderSecondary: "#00000d",
    backgroundPrimary: "#00000e",
    backgroundOnPrimary: "#00000f",
    backgroundControl: "#000010",
  },
};
const { colors: c, size, borderRadius } = THEME;

const renderThemed = (ui: ReactElement) =>
  render(<ThemeContext.Provider value={THEME}>{ui}</ThemeContext.Provider>);

const renderCard = (props: Partial<OptionCardProps> = {}) =>
  renderThemed(
    <OptionCard label="Moderate" selected={false} testID="card" {...props} />
  );

const flat = (testID: string) =>
  StyleSheet.flatten(screen.getByTestId(testID).props.style) as ViewStyle;
// Reanimated types this as taking nothing outside Jest; under Jest it reads a
// component's animated style.
const readAnimatedStyle = getAnimatedStyle as unknown as (
  component: unknown
) => ViewStyle & TextStyle;
const markScale = (testID: string) =>
  (flat(testID).transform as { scale: number }[] | undefined)?.[0]?.scale;
const labelStyle = () =>
  StyleSheet.flatten(screen.getByText("Moderate").props.style) as TextStyle;

describe("OptionCard look", () => {
  it("unselected: grey `border` token border, low-contrast label and ring, no fill", async () => {
    await renderCard();
    const card = flat("card");
    expect(card.borderColor).toBe(c.border);
    expect(card.backgroundColor).toBeUndefined();
    expect(labelStyle().color).toBe(c.foregroundLowContrast);
    expect(flat("card-indicator").borderColor).toBe(c.foregroundLowContrast);
    // The dot stays mounted so it can grow in: hidden at scale 0.
    expect(markScale("card-dot")).toBe(0);
    expect(flat("card-dot").opacity).toBe(0);
  });

  it("selected: primary border, high-contrast label, primary ring and dot", async () => {
    await renderCard({ selected: true });
    expect(flat("card").borderColor).toBe(c.primary);
    expect(labelStyle().color).toBe(c.foregroundHighContrast);
    expect(flat("card-indicator").borderColor).toBe(c.primary);
    expect(flat("card-dot").backgroundColor).toBe(c.primary);
    expect(markScale("card-dot")).toBe(1);
    expect(flat("card-dot").opacity).toBe(1);
  });

  it("sizes come from the theme", async () => {
    await renderCard({ selected: true });
    const card = flat("card");
    expect(card.minHeight).toBe(size.baseSize * 11);
    // The theme's corner radius as is, like Button and TextInput.
    expect(card.borderRadius).toBe(borderRadius);
    expect(card.borderWidth).toBe(THEME.borderWidth / 2);
    expect(card.paddingVertical).toBe(size.baseSize * 3);
    expect(card.paddingHorizontal).toBe(size.baseSize * 4);
    // Ring and dot as RadioOptionItem draws them: circles from their own size.
    const ring = flat("card-indicator");
    expect(ring.width).toBe(size.baseSize * 4);
    expect(ring.height).toBe(size.baseSize * 4);
    expect(ring.borderRadius).toBe(size.baseSize * 2);
    expect(ring.borderWidth).toBe(THEME.borderWidth);
    const dot = flat("card-dot");
    expect(dot.width).toBe(size.baseSize * 2);
    expect(dot.height).toBe(size.baseSize * 2);
    expect(dot.borderRadius).toBe(size.baseSize);
    expect(labelStyle().fontSize).toBe(THEME.typography.h3.fontSize);
  });

  // Owner pick 2A: a disabled option keeps its own colours and the whole
  // option fades, like a disabled Button. The ring used to take the card fill
  // and vanished on the light page.
  it("disabled: keeps its colours and the whole option fades", async () => {
    await renderCard();
    const enabled = flat("card");
    const ring = flat("card-indicator").borderColor;
    expect(enabled.opacity === undefined || enabled.opacity === 1).toBe(true);
    await renderCard({ disabled: true });
    const faded = flat("card").opacity as number;
    expect(faded).toBeGreaterThan(0);
    expect(faded).toBeLessThan(1);
    expect(flat("card-indicator").borderColor).toBe(ring);
    expect(flat("card").borderColor).toBe(enabled.borderColor);
    await renderCard({ disabled: true, selected: true });
    expect(flat("card-indicator").borderColor).toBe(c.primary);
  });

  it("renders the description in p1, low contrast", async () => {
    await renderCard({ description: "1 to 3 years" });
    const description = StyleSheet.flatten(
      screen.getByText("1 to 3 years").props.style
    ) as TextStyle;
    expect(description.color).toBe(c.foregroundLowContrast);
    expect(description.fontSize).toBe(THEME.typography.p1.fontSize);
  });

  it("checkbox: unselected box is a low-contrast outline", async () => {
    await renderCard({ variant: "checkbox" });
    const box = flat("card-indicator");
    expect(box.borderColor).toBe(c.foregroundLowContrast);
    expect(box.backgroundColor).toBeUndefined();
    expect(box.width).toBe(size.baseSize * 4);
    // As CheckboxOptionItem: baseSize corners on a baseSize × 4 box.
    expect(box.borderRadius).toBe(size.baseSize);
    expect(flat("card-fill").opacity).toBe(0);
    expect(markScale("card-check-mark")).toBe(0);
  });

  it("checkbox: selected box is filled primary with a backgroundPrimary check", async () => {
    await renderCard({ variant: "checkbox", selected: true });
    const box = flat("card-indicator");
    expect(box.borderColor).toBe(c.primary);
    expect(flat("card-fill").backgroundColor).toBe(c.primary);
    expect(flat("card-fill").opacity).toBe(1);
    expect(markScale("card-check-mark")).toBe(1);
    const check = screen.getByTestId("card-check");
    expect(check.props.color ?? StyleSheet.flatten(check.props.style).color).toBe(
      c.backgroundPrimary
    );
  });
});

// Changes of state animate like the rest of Atlas (the text field's border,
// the chevron): withTiming with DEFAULT_TIMING_CONFIG. Read halfway through
// and once it has run; the real Reanimated runs under Jest here.
describe("OptionCard motion", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });
  afterEach(async () => {
    await act(async () => {
      jest.runOnlyPendingTimers();
    });
    await screen.unmount();
    jest.useRealTimers();
  });

  const rerenderCard = async (
    result: Awaited<ReturnType<typeof renderCard>>,
    props: Partial<OptionCardProps>
  ) =>
    result.rerender(
      <ThemeContext.Provider value={THEME}>
        <OptionCard label="Moderate" selected={false} testID="card" {...props} />
      </ThemeContext.Provider>
    );
  const advance = async (ms: number) => {
    await act(async () => {
      jest.advanceTimersByTime(ms);
    });
  };
  // Reanimated's Jest updater keeps animated values off props.style; read them
  // with getAnimatedStyle.
  const anim = (testID: string) =>
    readAnimatedStyle(
      testID === "label" ? screen.getByText("Moderate") : screen.getByTestId(testID)
    );
  const animScale = (testID: string) =>
    (anim(testID).transform as { scale: number }[] | undefined)?.[0]?.scale;
  const half = DEFAULT_TIMING_CONFIG.duration / 2;
  const past = DEFAULT_TIMING_CONFIG.duration + 50;

  it("shows its state at once on the first render", async () => {
    await renderCard({ selected: true });
    expect(anim("card").borderColor).toBe(c.primary);
    expect(animScale("card-dot")).toBe(1);
  });

  it("selecting blends the border, label and ring to the accent and grows the dot", async () => {
    const result = await renderCard();
    await rerenderCard(result, { selected: true });
    await advance(half);
    const midBorder = anim("card").borderColor;
    expect(midBorder).not.toBe(c.border);
    expect(midBorder).not.toBe(c.primary);
    expect(anim("label").color).not.toBe(c.foregroundLowContrast);
    expect(anim("label").color).not.toBe(c.foregroundHighContrast);
    const midScale = animScale("card-dot") as number;
    expect(midScale).toBeGreaterThan(0);
    expect(midScale).toBeLessThan(1);
    await advance(past);
    expect(anim("card").borderColor).toBe(c.primary);
    expect(anim("label").color).toBe(c.foregroundHighContrast);
    expect(anim("card-indicator").borderColor).toBe(c.primary);
    expect(animScale("card-dot")).toBe(1);
  });

  it("unselecting runs it back", async () => {
    const result = await renderCard({ selected: true });
    await rerenderCard(result, { selected: false });
    await advance(half);
    expect(animScale("card-dot")).toBeGreaterThan(0);
    await advance(past);
    expect(anim("card").borderColor).toBe(c.border);
    expect(anim("label").color).toBe(c.foregroundLowContrast);
    expect(animScale("card-dot")).toBe(0);
  });

  it("checking fades the box fill in and grows the check", async () => {
    const result = await renderCard({ variant: "checkbox" });
    await rerenderCard(result, { variant: "checkbox", selected: true });
    await advance(half);
    const fill = anim("card-fill").opacity as number;
    expect(fill).toBeGreaterThan(0);
    expect(fill).toBeLessThan(1);
    await advance(past);
    expect(anim("card-fill").opacity).toBe(1);
    expect(animScale("card-check-mark")).toBe(1);
  });

  it("disabling fades the option in the same time", async () => {
    const result = await renderCard();
    await rerenderCard(result, { disabled: true });
    await advance(half);
    const mid = anim("card").opacity as number;
    expect(mid).toBeLessThan(1);
    expect(mid).toBeGreaterThan(OPTION_DISABLED_OPACITY);
    await advance(past);
    expect(anim("card").opacity).toBe(OPTION_DISABLED_OPACITY);
  });
});

describe("OptionCard accessibility", () => {
  it("radio: role radio, selected state, label + description", async () => {
    await renderCard({ selected: true, description: "1 to 3 years" });
    const card = screen.getByRole("radio", { name: "Moderate, 1 to 3 years" });
    expect(card.props.accessibilityState).toEqual(
      expect.objectContaining({ selected: true, disabled: false })
    );
  });

  it("checkbox: role checkbox, checked state", async () => {
    await renderCard({ variant: "checkbox", selected: true });
    const card = screen.getByRole("checkbox", { name: "Moderate" });
    expect(card.props.accessibilityState).toEqual(
      expect.objectContaining({ checked: true, disabled: false })
    );
  });

  it("reports disabled", async () => {
    await renderCard({ disabled: true });
    expect(screen.getByRole("radio").props.accessibilityState).toEqual(
      expect.objectContaining({ selected: false, disabled: true })
    );
  });
});

describe("OptionCard press", () => {
  it("calls onPress", async () => {
    const onPress = jest.fn();
    await renderCard({ onPress });
    await fireEvent.press(screen.getByTestId("card"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("doesn't call onPress when disabled", async () => {
    const onPress = jest.fn();
    await renderCard({ onPress, disabled: true });
    await fireEvent.press(screen.getByTestId("card"));
    expect(onPress).not.toHaveBeenCalled();
  });
});

// D6: theme tokens only. Reads every style the component renders and fails
// on any colour that isn't a theme token, any radius other than
// the theme's borderRadius as is, or (indicators, as RadioOptionItem and
// CheckboxOptionItem draw them) a baseSize multiple no larger than half the
// element's own width; and any
// size that isn't baseSize × n or from borderWidth.
type JsonNode = { type: string; props: Record<string, unknown>; children: (JsonNode | string)[] | null };

const SIZE_KEYS = /^(width|height|minWidth|minHeight|maxWidth|maxHeight|gap|rowGap|columnGap|padding\w*|margin\w*|top|bottom|left|right)$/;
const WIDTH_KEYS = /^border\w*Width$/;
const RADIUS_KEYS = /^border\w*Radius$/;
const COLOUR_KEYS = /colou?r$/i;
// Typography comes from theme.typography; the rest aren't sizes.
const IGNORED_KEYS = /^(fontSize|lineHeight|fontWeight|fontFamily|opacity|flex|flexGrow|flexShrink|zIndex)$/;

const sweepD6 = (theme: AtlasTheme, tree: unknown) => {
  const allowedColours = new Set(Object.values(theme.colors));
  const violations: string[] = [];
  const isMultiple = (v: number, of: number) =>
    Math.abs(v / of - Math.round(v / of)) < 1e-9;
  const visit = (node: JsonNode | string) => {
    if (typeof node === "string") return;
    const style = StyleSheet.flatten(node.props.style as ViewStyle) ?? {};
    const entries: [string, unknown][] = Object.entries(style);
    if (node.props.color !== undefined) entries.push(["color", node.props.color]);
    for (const [key, value] of entries) {
      if (value === undefined || IGNORED_KEYS.test(key)) continue;
      const where = `${node.type}.${key}=${String(value)}`;
      if (COLOUR_KEYS.test(key)) {
        if (!allowedColours.has(value as string)) violations.push(where);
      } else if (RADIUS_KEYS.test(key)) {
        const width = (style as { width?: unknown }).width;
        const indicator =
          typeof value === "number" &&
          typeof width === "number" &&
          isMultiple(value, theme.size.baseSize) &&
          value <= width / 2;
        if (value !== theme.borderRadius && !indicator)
          violations.push(where);
      } else if (WIDTH_KEYS.test(key)) {
        if (value !== theme.borderWidth && value !== theme.borderWidth / 2)
          violations.push(where);
      } else if (SIZE_KEYS.test(key)) {
        if (typeof value !== "number" || !isMultiple(value, theme.size.baseSize))
          violations.push(where);
      } else if (typeof value === "number") {
        violations.push(`unchecked numeric ${where}`);
      }
    }
    node.children?.forEach(visit);
  };
  const roots = Array.isArray(tree) ? tree : [tree];
  roots.forEach((root) => root && visit(root as JsonNode));
  return violations;
};

describe("OptionCard D6 sweep (theme tokens only)", () => {
  const cases: Partial<OptionCardProps>[] = [];
  for (const variant of ["radio", "checkbox"] as const)
    for (const selected of [false, true])
      for (const disabled of [false, true])
        cases.push({ variant, selected, disabled, description: "Details" });

  it.each(cases)(
    "$variant selected=$selected disabled=$disabled uses theme tokens only",
    async (props) => {
      await renderCard(props);
      expect(sweepD6(THEME, screen.toJSON())).toEqual([]);
    }
  );
});
