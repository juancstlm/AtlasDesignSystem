import { describe, expect, it, jest } from "@jest/globals";
import { ReactElement, useState } from "react";
import { StyleSheet, ViewStyle } from "react-native";
import { fireEvent, render, screen } from "@testing-library/react-native";

import { ThemeContext } from "../../context";
import { ATLAS_LIGHT } from "../../themes";
import { AtlasTheme } from "../../types";

import OptionCardGroup from "./OptionCardGroup";
import { OptionCardGroupOption } from "./types";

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
const { size } = THEME;

const renderThemed = (ui: ReactElement) =>
  render(<ThemeContext.Provider value={THEME}>{ui}</ThemeContext.Provider>);

const OPTIONS: OptionCardGroupOption<string>[] = [
  { value: "low", label: "Low" },
  { value: "moderate", label: "Moderate", description: "Most days" },
  { value: "high", label: "High", disabled: true },
];

const selectedOf = (role: "radio" | "checkbox") =>
  screen
    .getAllByRole(role)
    .map((n) => n.props.accessibilityState?.[role === "radio" ? "selected" : "checked"]);

describe("OptionCardGroup radio", () => {
  it("is a radiogroup with testIDs per option and baseSize×2 gaps", async () => {
    await renderThemed(
      <OptionCardGroup options={OPTIONS} value="low" onChange={() => {}} testID="stress" />
    );
    // Not an accessibility element itself (that would merge the cards), so
    // getByRole can't see it; read the role off the View.
    const group = screen.getByTestId("stress");
    expect(group.props.accessibilityRole).toBe("radiogroup");
    expect((StyleSheet.flatten(group.props.style) as ViewStyle).gap).toBe(
      size.baseSize * 2
    );
    expect(screen.getByTestId("stress-0")).toBeTruthy();
    expect(screen.getByTestId("stress-2")).toBeTruthy();
    expect(selectedOf("radio")).toEqual([true, false, false]);
  });

  it("calls onChange with the pressed option's value", async () => {
    const onChange = jest.fn();
    await renderThemed(
      <OptionCardGroup options={OPTIONS} value="low" onChange={onChange} testID="stress" />
    );
    await fireEvent.press(screen.getByTestId("stress-1"));
    expect(onChange).toHaveBeenCalledWith("moderate");
  });

  it("selects one option at a time", async () => {
    const Controlled = () => {
      const [value, setValue] = useState<string | undefined>(undefined);
      return (
        <OptionCardGroup options={OPTIONS} value={value} onChange={setValue} testID="stress" />
      );
    };
    await renderThemed(<Controlled />);
    expect(selectedOf("radio")).toEqual([false, false, false]);
    await fireEvent.press(screen.getByTestId("stress-0"));
    expect(selectedOf("radio")).toEqual([true, false, false]);
    await fireEvent.press(screen.getByTestId("stress-1"));
    expect(selectedOf("radio")).toEqual([false, true, false]);
  });

  it("a disabled option can't be pressed", async () => {
    const onChange = jest.fn();
    await renderThemed(
      <OptionCardGroup options={OPTIONS} onChange={onChange} testID="stress" />
    );
    await fireEvent.press(screen.getByTestId("stress-2"));
    expect(onChange).not.toHaveBeenCalled();
  });

  it("without testID, the cards get none", async () => {
    await renderThemed(<OptionCardGroup options={OPTIONS} onChange={() => {}} />);
    expect(screen.queryByTestId("undefined-0")).toBeNull();
    expect(screen.getAllByRole("radio")).toHaveLength(3);
  });
});

describe("OptionCardGroup checkbox", () => {
  it("adds a pressed option to values", async () => {
    const onChange = jest.fn();
    await renderThemed(
      <OptionCardGroup
        variant="checkbox"
        options={OPTIONS}
        values={["low"]}
        onChange={onChange}
        testID="days"
      />
    );
    expect(screen.getByTestId("days").props.accessibilityRole).toBeUndefined();
    expect(selectedOf("checkbox")).toEqual([true, false, false]);
    await fireEvent.press(screen.getByTestId("days-1"));
    expect(onChange).toHaveBeenCalledWith(["low", "moderate"]);
  });

  it("removes a pressed option that is already in values", async () => {
    const onChange = jest.fn();
    await renderThemed(
      <OptionCardGroup
        variant="checkbox"
        options={OPTIONS}
        values={["low", "moderate"]}
        onChange={onChange}
        testID="days"
      />
    );
    await fireEvent.press(screen.getByTestId("days-0"));
    expect(onChange).toHaveBeenCalledWith(["moderate"]);
  });

  it("toggles in and out when controlled", async () => {
    const Controlled = () => {
      const [values, setValues] = useState<string[]>([]);
      return (
        <OptionCardGroup
          variant="checkbox"
          options={OPTIONS}
          values={values}
          onChange={setValues}
          testID="days"
        />
      );
    };
    await renderThemed(<Controlled />);
    await fireEvent.press(screen.getByTestId("days-0"));
    await fireEvent.press(screen.getByTestId("days-1"));
    expect(selectedOf("checkbox")).toEqual([true, true, false]);
    await fireEvent.press(screen.getByTestId("days-0"));
    expect(selectedOf("checkbox")).toEqual([false, true, false]);
  });

  it("a disabled option can't be pressed", async () => {
    const onChange = jest.fn();
    await renderThemed(
      <OptionCardGroup
        variant="checkbox"
        options={OPTIONS}
        values={[]}
        onChange={onChange}
        testID="days"
      />
    );
    await fireEvent.press(screen.getByTestId("days-2"));
    expect(onChange).not.toHaveBeenCalled();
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

describe("OptionCardGroup D6 sweep (theme tokens only)", () => {
  it("radio uses theme tokens only", async () => {
    await renderThemed(
      <OptionCardGroup options={OPTIONS} value="moderate" onChange={() => {}} />
    );
    expect(sweepD6(THEME, screen.toJSON())).toEqual([]);
  });

  it("checkbox uses theme tokens only", async () => {
    await renderThemed(
      <OptionCardGroup
        variant="checkbox"
        options={OPTIONS}
        values={["low", "high"]}
        onChange={() => {}}
      />
    );
    expect(sweepD6(THEME, screen.toJSON())).toEqual([]);
  });
});
