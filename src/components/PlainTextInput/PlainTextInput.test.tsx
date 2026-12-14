import { describe, expect, it, jest } from "@jest/globals";
import { ReactElement } from "react";
import { StyleSheet, TextStyle, ViewStyle } from "react-native";
import { fireEvent, render, screen } from "@testing-library/react-native";

import { ThemeContext } from "../../context";
import { ATLAS_LIGHT } from "../../themes";
import { AtlasTheme } from "../../types";

import PlainTextInput from "./PlainTextInput";
import { PlainTextInputProps } from "./types";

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
const { colors: c, size, typography } = THEME;

const renderThemed = (ui: ReactElement) =>
  render(<ThemeContext.Provider value={THEME}>{ui}</ThemeContext.Provider>);

const renderField = (props: Partial<PlainTextInputProps> = {}) =>
  renderThemed(
    <PlainTextInput
      value="Push day"
      onChangeText={() => {}}
      accessibilityLabel="Name"
      testID="field"
      {...props}
    />
  );

const input = () => screen.getByTestId("field");
const inputStyle = () =>
  StyleSheet.flatten(input().props.style) as TextStyle;
// The message is hidden from screen readers (they hear it as the hint), so
// queries must include hidden elements to see it.
const HIDDEN = { includeHiddenElements: true };
const errorStyle = () =>
  StyleSheet.flatten(
    screen.getByTestId("field-error", HIDDEN).props.style
  ) as TextStyle;

describe("PlainTextInput text", () => {
  it("renders the value", async () => {
    await renderField();
    expect(screen.getByDisplayValue("Push day")).toBeTruthy();
  });

  it("uses h3 in foregroundHighContrast, with no border, fill or side padding", async () => {
    await renderField();
    const style = inputStyle();
    expect(style.fontSize).toBe(typography.h3.fontSize);
    expect(style.fontFamily).toBe(typography.h3.fontFamily);
    expect(style.fontWeight).toBe(typography.h3.fontWeight);
    expect(style.color).toBe(c.foregroundHighContrast);
    expect(style.borderWidth).toBeUndefined();
    expect(style.backgroundColor).toBeUndefined();
    expect(style.paddingHorizontal).toBe(0);
  });

  it("keeps its normal text colour while showing an error", async () => {
    await renderField({ error: "That name is taken" });
    expect(inputStyle().color).toBe(c.foregroundHighContrast);
    expect(inputStyle().borderWidth).toBeUndefined();
  });

  it("has a single-line minimum height of baseSize×9, text centred", async () => {
    await renderField();
    expect(inputStyle().minHeight).toBe(size.baseSize * 9);
    expect(inputStyle().textAlignVertical).toBe("center");
    expect(input().props.multiline).toBe(false);
  });

  it("multiline grows from the same minimum, text from the top", async () => {
    await renderField({ multiline: true });
    expect(input().props.multiline).toBe(true);
    expect(inputStyle().minHeight).toBe(size.baseSize * 9);
    expect(inputStyle().height).toBeUndefined();
    expect(inputStyle().textAlignVertical).toBe("top");
    expect(inputStyle().lineHeight).toBe(typography.h3.lineHeight);
  });

  it("calls onChangeText", async () => {
    const onChangeText = jest.fn();
    await renderField({ onChangeText });
    await fireEvent.changeText(input(), "Pull day");
    expect(onChangeText).toHaveBeenCalledWith("Pull day");
  });

  it("draws the caret and selection in primary", async () => {
    await renderField();
    expect(input().props.selectionColor).toBe(c.primary);
    expect(input().props.cursorColor).toBe(c.primary);
  });
});

describe("PlainTextInput placeholder", () => {
  it("shows the dimmed placeholder while the value is empty", async () => {
    await renderField({ value: "", placeholder: "Push day" });
    const field = screen.getByPlaceholderText("Push day");
    expect(field.props.value).toBe("");
    expect(field.props.placeholderTextColor).toBe(c.foregroundLowContrast);
  });

  it("has no placeholder unless one is given", async () => {
    await renderField({ value: "" });
    expect(input().props.placeholder).toBeUndefined();
  });
});

describe("PlainTextInput alignment", () => {
  it("is centred by default", async () => {
    await renderField();
    expect(inputStyle().textAlign).toBe("center");
  });

  it("aligns left when asked", async () => {
    await renderField({ align: "left" });
    expect(inputStyle().textAlign).toBe("left");
  });
});

describe("PlainTextInput error", () => {
  it("shows no message without an error", async () => {
    await renderField();
    expect(screen.queryByTestId("field-error", HIDDEN)).toBeNull();
  });

  it("shows the message under the text in the error colour, p2", async () => {
    await renderField({ error: "That name is taken" });
    expect(screen.getByText("That name is taken", HIDDEN)).toBeTruthy();
    const style = errorStyle();
    // The same colour as FieldError (Text status="error").
    expect(style.color).toBe(c.secondaryNegative);
    expect(style.fontSize).toBe(typography.p2.fontSize);
    expect(style.marginTop).toBe(size.baseSize * 1);
    expect(style.textAlign).toBe("center");
  });

  it("aligns the message like the text", async () => {
    await renderField({ error: "That name is taken", align: "left" });
    expect(errorStyle().textAlign).toBe("left");
  });

  it("puts the message below the input", async () => {
    await renderField({ error: "That name is taken" });
    const tree = screen.toJSON() as unknown as {
      children: { props: { testID?: string } }[];
    };
    expect(tree.children.map((child) => child.props.testID)).toEqual([
      "field",
      "field-error",
    ]);
  });
});

describe("PlainTextInput accessibility", () => {
  it("labels the input with accessibilityLabel", async () => {
    await renderField();
    expect(screen.getByLabelText("Name")).toBe(input());
  });

  it("announces the error as the input's hint", async () => {
    await renderField({ error: "That name is taken" });
    expect(screen.getByHintText("That name is taken")).toBe(input());
  });

  it("has no hint without an error", async () => {
    await renderField();
    expect(input().props.accessibilityHint).toBeUndefined();
  });

  it("keeps the caller's hint after the error", async () => {
    await renderField({ accessibilityHint: "Up to 40 characters" });
    expect(input().props.accessibilityHint).toBe("Up to 40 characters");
    await renderField({
      accessibilityHint: "Up to 40 characters",
      error: "That name is taken",
    });
    expect(input().props.accessibilityHint).toBe(
      "That name is taken. Up to 40 characters"
    );
  });

  it("hides the visible message from screen readers, so it isn't read twice", async () => {
    await renderField({ error: "That name is taken" });
    const message = screen.getByTestId("field-error", HIDDEN);
    expect(message.props.importantForAccessibility).toBe("no");
    expect(message.props.accessibilityElementsHidden).toBe(true);
    expect(screen.queryByText("That name is taken")).toBeNull();
  });
});

describe("PlainTextInput pass-through", () => {
  it("passes TextInput props to the inner input", async () => {
    const onSubmitEditing = jest.fn();
    await renderField({
      maxLength: 40,
      autoFocus: true,
      selectTextOnFocus: true,
      returnKeyType: "done",
      autoCapitalize: "words",
      onSubmitEditing,
    });
    const props = input().props;
    expect(props.maxLength).toBe(40);
    expect(props.autoFocus).toBe(true);
    expect(props.selectTextOnFocus).toBe(true);
    expect(props.returnKeyType).toBe("done");
    expect(props.autoCapitalize).toBe("words");
    await fireEvent(input(), "submitEditing");
    expect(onSubmitEditing).toHaveBeenCalled();
  });

  it("uses the theme's keyboard appearance", async () => {
    await renderField();
    expect(input().props.keyboardAppearance).toBe(THEME.keyboardAppearance);
  });

  it("applies containerStyle to the outer view", async () => {
    await renderField({ containerStyle: { marginBottom: size.baseSize * 2 } });
    const container = screen.toJSON() as unknown as { props: { style: ViewStyle } };
    expect(StyleSheet.flatten(container.props.style)?.marginBottom).toBe(
      size.baseSize * 2
    );
  });
});

// Theme tokens only, as in PillButton.test.tsx. Reads every style the
// component renders, plus the colour props a TextInput takes, and fails on any
// colour that isn't a theme token, any radius other than the theme's
// borderRadius, any width other than borderWidth (or half), and any size that
// isn't baseSize × n.
type JsonNode = { type: string; props: Record<string, unknown>; children: (JsonNode | string)[] | null };

const SIZE_KEYS = /^(width|height|minWidth|minHeight|maxWidth|maxHeight|gap|rowGap|columnGap|padding\w*|margin\w*|top|bottom|left|right)$/;
const WIDTH_KEYS = /^border\w*Width$/;
const RADIUS_KEYS = /^border\w*Radius$/;
const COLOUR_KEYS = /colou?r$/i;
const COLOUR_PROPS = ["color", "placeholderTextColor", "selectionColor", "cursorColor"];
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
    for (const prop of COLOUR_PROPS)
      if (node.props[prop] !== undefined) entries.push([prop, node.props[prop]]);
    for (const [key, value] of entries) {
      if (value === undefined || IGNORED_KEYS.test(key)) continue;
      const where = `${node.type}.${key}=${String(value)}`;
      if (COLOUR_KEYS.test(key)) {
        if (!allowedColours.has(value as string)) violations.push(where);
      } else if (RADIUS_KEYS.test(key)) {
        if (value !== theme.borderRadius) violations.push(where);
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

describe("PlainTextInput D6 sweep (theme tokens only)", () => {
  const cases: Partial<PlainTextInputProps>[] = [];
  for (const multiline of [false, true])
    for (const error of [undefined, "That name is taken"])
      for (const align of ["center", "left"] as const)
        for (const value of ["", "Push day"])
          cases.push({ multiline, error, align, value, placeholder: "Push day" });

  it.each(cases)(
    "multiline=$multiline error=$error align=$align value='$value' uses theme tokens only",
    async (props) => {
      await renderField(props);
      expect(sweepD6(THEME, screen.toJSON())).toEqual([]);
    }
  );

  it("the sweep catches a literal", () => {
    const tree = {
      type: "TextInput",
      props: {
        style: { color: "#333333", minHeight: 50, borderRadius: 28 },
        placeholderTextColor: "rgba(0,0,0,0.3)",
        selectionColor: "#007aff",
      },
      children: null,
    };
    expect(sweepD6(THEME, tree)).toHaveLength(5);
  });
});
