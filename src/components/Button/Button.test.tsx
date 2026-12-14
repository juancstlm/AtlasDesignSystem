import { describe, expect, it, jest } from "@jest/globals";
import { ReactElement } from "react";
import { StyleSheet, TextStyle, ViewStyle } from "react-native";
import { act, fireEvent, render, screen } from "@testing-library/react-native";

import { ThemeContext } from "../../context";
import { ATLAS_LIGHT } from "../../themes";
import { AtlasTheme } from "../../types";

import Button from "./Button";
import { ButtonAppearance, ButtonProps } from "./types";

const APPEARANCES: ButtonAppearance[] = [
  "primary",
  "secondary",
  "destructive",
  "plain",
];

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

const renderButton = (props: Partial<ButtonProps> = {}) =>
  renderThemed(<Button text="Save" testID="btn" {...props} />);

const containerStyle = () =>
  StyleSheet.flatten(screen.getByTestId("btn").props.style) as ViewStyle;
const labelStyle = () =>
  StyleSheet.flatten(screen.getByText("Save").props.style) as TextStyle;

describe("Button colours", () => {
  // One button, four appearances (owner picks 2A, 3A, 4A, D1): the main
  // action on the accent; the others on the control fill (as the
  // SegmentedControl track) with the label carrying the meaning. A disabled
  // button keeps its own colours and fades (D2).
  const cases: [ButtonAppearance, boolean, string | undefined, string][] = [
    ["primary", false, c.primary, c.foregroundOnPrimary],
    ["secondary", false, c.backgroundControl, c.foregroundPrimary],
    ["destructive", false, c.backgroundControl, c.secondaryNegative],
    ["plain", false, undefined, c.foregroundPrimary],
    ["primary", true, c.primary, c.foregroundOnPrimary],
    ["secondary", true, c.backgroundControl, c.foregroundPrimary],
    ["destructive", true, c.backgroundControl, c.secondaryNegative],
    ["plain", true, undefined, c.foregroundPrimary],
  ];
  it.each(cases)(
    "%s (disabled: %s) has fill %s and label %s",
    async (appearance, disabled, fill, label) => {
      await renderButton({ appearance, disabled });
      expect(containerStyle().backgroundColor).toBe(fill);
      expect(labelStyle().color).toBe(label);
    }
  );

  it("defaults to primary", async () => {
    await renderButton();
    expect(containerStyle().backgroundColor).toBe(c.primary);
    expect(labelStyle().color).toBe(c.foregroundOnPrimary);
  });

  it.each(APPEARANCES)("%s has no outline", async (appearance) => {
    await renderButton({ appearance });
    expect(containerStyle().borderWidth).toBeUndefined();
  });

  it.each(APPEARANCES)(
    "%s fades when disabled, and only then",
    async (appearance) => {
      await renderButton({ appearance });
      const enabled = containerStyle().opacity;
      expect(enabled === undefined || enabled === 1).toBe(true);
      await renderButton({ appearance, disabled: true });
      const faded = containerStyle().opacity as number;
      expect(faded).toBeGreaterThan(0);
      expect(faded).toBeLessThan(1);
    }
  );

  it("dims while pressed, and goes back on release (D4)", async () => {
    await renderButton();
    const button = screen.getByTestId("btn");
    // The touch as React Native's responder system delivers it to the host
    // view; Pressable's own state turns `pressed` on and off.
    const touch = {
      nativeEvent: {
        touches: [],
        changedTouches: [],
        pageX: 0,
        pageY: 0,
        locationX: 0,
        locationY: 0,
        timestamp: 0,
      },
      persist: () => undefined,
      currentTarget: { measure: () => undefined },
    };
    await fireEvent(button, "responderGrant", touch);
    const pressed = containerStyle().opacity as number;
    expect(pressed).toBeGreaterThan(0);
    expect(pressed).toBeLessThan(1);
    await fireEvent(button, "responderRelease", touch);
    // Pressable holds a short press on screen for its minimum duration.
    await act(() => new Promise((resolve) => setTimeout(resolve, 300)));
    const released = containerStyle().opacity;
    expect(released === undefined || released === 1).toBe(true);
  });
});

describe("Button sizes", () => {
  it("regular (default): height baseSize×11, the theme's borderRadius, h3 label", async () => {
    await renderButton();
    const style = containerStyle();
    expect(style.height).toBe(size.baseSize * 11);
    expect(style.borderRadius).toBe(borderRadius);
    expect(style.paddingHorizontal).toBe(size.baseSize * 4);
    expect(labelStyle().fontSize).toBe(THEME.typography.h3.fontSize);
    expect(labelStyle().lineHeight).toBe(THEME.typography.h3.lineHeight);
  });

  it("small: height baseSize×7, the theme's borderRadius, p1 label", async () => {
    await renderButton({ size: "small" });
    const style = containerStyle();
    expect(style.height).toBe(size.baseSize * 7);
    expect(style.borderRadius).toBe(borderRadius);
    expect(style.paddingHorizontal).toBe(size.baseSize * 4);
    expect(labelStyle().fontSize).toBe(THEME.typography.p1.fontSize);
    expect(labelStyle().lineHeight).toBe(THEME.typography.p1.lineHeight);
  });

  it("doesn't force flex; the caller's containerStyle can share a row", async () => {
    await renderButton();
    expect(containerStyle().flex).toBeUndefined();
    await renderButton({ containerStyle: { flex: 1 } });
    expect(containerStyle().flex).toBe(1);
  });
});

describe("Button press", () => {
  it("calls onPress", async () => {
    const onPress = jest.fn();
    await renderButton({ onPress });
    await fireEvent.press(screen.getByTestId("btn"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  const blocked: [string, Partial<ButtonProps>][] = [
    ["disabled", { disabled: true }],
    ["loading", { loading: true }],
  ];
  it.each(blocked)("doesn't call onPress while %s", async (_, props) => {
    const onPress = jest.fn();
    await renderButton({ onPress, ...props });
    await fireEvent.press(screen.getByTestId("btn"));
    expect(onPress).not.toHaveBeenCalled();
  });
});

describe("Button accessibility", () => {
  it("is a button labelled with its text", async () => {
    await renderButton();
    const button = screen.getByRole("button", { name: "Save" });
    expect(button.props.accessibilityState).toEqual(
      expect.objectContaining({ disabled: false, busy: false })
    );
  });

  it("uses accessibilityLabel when given", async () => {
    await renderButton({ accessibilityLabel: "Save changes" });
    expect(screen.getByRole("button", { name: "Save changes" })).toBeTruthy();
  });

  it("reports disabled and busy", async () => {
    await renderButton({ disabled: true });
    expect(screen.getByTestId("btn").props.accessibilityState).toEqual(
      expect.objectContaining({ disabled: true })
    );
    await renderButton({ loading: true });
    expect(screen.getByTestId("btn").props.accessibilityState).toEqual(
      expect.objectContaining({ busy: true })
    );
  });
});

describe("Button loading", () => {
  const cases: [ButtonAppearance, boolean, string][] = [
    ["primary", false, c.foregroundOnPrimary],
    ["secondary", false, c.foregroundPrimary],
    ["destructive", false, c.secondaryNegative],
    ["plain", false, c.foregroundPrimary],
    ["primary", true, c.foregroundOnPrimary],
  ];
  it.each(cases)(
    "%s (disabled: %s) shows a spinner in the label colour and hides the text",
    async (appearance, disabled, colour) => {
      await renderButton({ appearance, disabled, loading: true });
      expect(screen.queryByText("Save")).toBeNull();
      expect(screen.getByTestId("btn-loading").props.color).toBe(colour);
      // keeps its size while loading
      expect(containerStyle().height).toBe(size.baseSize * 11);
    }
  );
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

describe("Button D6 sweep (theme tokens only)", () => {
  const cases: Partial<ButtonProps>[] = [];
  for (const appearance of APPEARANCES)
    for (const sz of ["regular", "small"] as const)
      for (const disabled of [false, true])
        for (const loading of [false, true])
          cases.push({ appearance, size: sz, disabled, loading });

  it.each(cases)(
    "$appearance $size disabled=$disabled loading=$loading uses theme tokens only",
    async (props) => {
      await renderButton(props);
      expect(sweepD6(THEME, screen.toJSON())).toEqual([]);
    }
  );

  it("the sweep catches a literal", () => {
    const tree = {
      type: "View",
      props: { style: { backgroundColor: "rgba(0,0,0,0.1)", borderRadius: 28, height: 50 } },
      children: null,
    };
    expect(sweepD6(THEME, tree)).toHaveLength(3);
  });
});
