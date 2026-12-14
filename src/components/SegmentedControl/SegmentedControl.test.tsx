import { describe, expect, it, jest, beforeEach, afterEach } from "@jest/globals";
import { ReactElement, useState } from "react";
import { StyleSheet, TextStyle, ViewStyle } from "react-native";
import { getAnimatedStyle } from "react-native-reanimated";
import { act, fireEvent, render, screen } from "@testing-library/react-native";

import { ThemeContext } from "../../context";
import { ATLAS_LIGHT } from "../../themes";
import { AtlasTheme } from "../../types";
import { Form } from "../Forms/Form";
import { FormSegmentedControl } from "../Forms/FormSegmentedControl";

import SegmentedControl, { THUMB_SLIDE } from "./SegmentedControl";

// Every colour token is unique and the scale values are odd primes, so a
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
const { colors: c, size, borderWidth, borderRadius, typography } = THEME;
const b = size.baseSize;

type Stat = "oneRM" | "volume" | "max";

const options = [
  { label: "1RM", value: "oneRM" as const, testID: "stat-oneRM" },
  { label: "Volume", value: "volume" as const, testID: "stat-volume" },
  { label: "Max. Weight", value: "max" as const, testID: "stat-max" },
];

const renderThemed = (ui: ReactElement) =>
  render(<ThemeContext.Provider value={THEME}>{ui}</ThemeContext.Provider>);

type Node = ReturnType<typeof screen.getByText>;
const flat = (node: Node) =>
  StyleSheet.flatten(node.props.style) as ViewStyle & TextStyle;
const tablist = () =>
  screen.container.queryAll(
    (n) => n.props.accessibilityRole === "tablist"
  )[0];

const renderControl = async (
  props: Partial<React.ComponentProps<typeof SegmentedControl<Stat>>> = {}
) => {
  const onChange = jest.fn();
  await renderThemed(
    <SegmentedControl<Stat>
      options={options}
      value="volume"
      onChange={onChange}
      {...props}
    />
  );
  return onChange;
};

describe("SegmentedControl", () => {
  it("is a tab list with one tab per option, in order, the current one selected", async () => {
    await renderControl({ accessibilityLabel: "Statistic" });
    expect(screen.getByLabelText("Statistic")).toHaveProp(
      "accessibilityRole",
      "tablist"
    );
    expect(screen.getAllByRole("tab").map((tab) => tab.props.testID)).toEqual([
      "stat-oneRM",
      "stat-volume",
      "stat-max",
    ]);
    expect(screen.getByTestId("stat-volume")).toHaveProp("accessibilityState", {
      selected: true,
    });
    expect(screen.getByTestId("stat-oneRM")).toHaveProp("accessibilityState", {
      selected: false,
    });
  });

  it("reports the pressed option's value, also when it is already selected", async () => {
    const onChange = await renderControl();
    await fireEvent.press(screen.getByText("Max. Weight"));
    expect(onChange).toHaveBeenLastCalledWith("max");
    await fireEvent.press(screen.getByTestId("stat-volume"));
    expect(onChange).toHaveBeenLastCalledWith("volume");
  });

  it("takes values that are not strings", async () => {
    const onChange = jest.fn();
    await renderThemed(
      <SegmentedControl<boolean | null>
        options={[
          { label: "Default", value: null, testID: "null" },
          { label: "Off", value: false, testID: "false" },
          { label: "On", value: true, testID: "true" },
        ]}
        value={false}
        onChange={onChange}
      />
    );
    expect(screen.getByTestId("false")).toHaveProp("accessibilityState", {
      selected: true,
    });
    expect(screen.getByTestId("null")).toHaveProp("accessibilityState", {
      selected: false,
    });
    await fireEvent.press(screen.getByText("Default"));
    expect(onChange).toHaveBeenLastCalledWith(null);
  });

  it.each(["fill", "fit"] as const)(
    "draws fills only at width=%s: the track on backgroundOnPrimary, the selection on backgroundControl, no outline or primary colour",
    async (width) => {
      await renderControl({ width });
      const track = flat(tablist());
      expect(track).toMatchObject({
        flexDirection: "row",
        padding: borderWidth,
        borderRadius,
        backgroundColor: c.backgroundOnPrimary,
      });
      expect(track.borderWidth).toBeUndefined();
      expect(flat(screen.getByTestId("stat-volume")).backgroundColor).toBe(
        c.backgroundControl
      );
      expect(
        flat(screen.getByTestId("stat-oneRM")).backgroundColor
      ).toBeUndefined();
      const picked = flat(screen.getByText("Volume"));
      expect(picked.fontWeight).toBe(typography.p1.fontWeight);
      expect(picked.color).toBe(c.foregroundHighContrast);
      expect(flat(screen.getByText("1RM")).color).toBe(
        c.foregroundLowContrast
      );
    }
  );

  it("puts its track on backgroundPrimary with surface=\"card\", where backgroundOnPrimary would vanish", async () => {
    await renderControl({ surface: "card" });
    expect(flat(tablist()).backgroundColor).toBe(c.backgroundPrimary);
  });

  it("is large and full width by default: equal shares, baseSize × 9 tall with the track padding, p1 labels", async () => {
    await renderControl();
    for (const tab of screen.getAllByRole("tab")) {
      expect(flat(tab)).toMatchObject({
        flex: 1,
        minHeight: b * 9 - borderWidth * 2,
        paddingHorizontal: b,
        alignItems: "center",
        justifyContent: "center",
        // Concentric with the track: its radius less the track's padding.
        borderRadius: borderRadius - borderWidth,
      });
      expect(tab.props.hitSlop).toBeUndefined();
    }
    expect(flat(screen.getByText("Volume")).fontSize).toBe(
      typography.p1.fontSize
    );
  });

  it("is baseSize × 7 with size=\"small\": p2 labels and a touch area as tall as a large one", async () => {
    await renderControl({ size: "small" });
    expect(flat(screen.getByTestId("stat-oneRM")).minHeight).toBe(
      b * 7 - borderWidth * 2
    );
    expect(flat(screen.getByText("Volume")).fontSize).toBe(
      typography.p2.fontSize
    );
    expect(screen.getByTestId("stat-oneRM")).toHaveProp("hitSlop", 5);
  });

  it("is as wide as its labels with width=\"fit\": no shares, wider side padding", async () => {
    await renderControl({ width: "fit", size: "small" });
    const tab = flat(screen.getByTestId("stat-oneRM"));
    expect(tab.flex).toBeUndefined();
    expect(tab.paddingHorizontal).toBe(b * 2);
  });

  describe("the sliding selection", () => {
    const readStyle = getAnimatedStyle as unknown as (component: unknown) => {
      left?: number;
      width?: number;
    };
    beforeEach(() => {
      jest.useFakeTimers();
    });
    afterEach(async () => {
      await act(async () => {
        jest.runOnlyPendingTimers();
      });
      jest.useRealTimers();
    });

    /** One frame: enough for a value set at once, a fraction of a slide. */
    const FRAME = 16;

    const layout = (x: number, width: number) => ({
      nativeEvent: { layout: { x, y: 3, width, height: 39 } },
    });
    const measure = async () => {
      await fireEvent(screen.getByTestId("stat-oneRM"), "layout", layout(3, 100));
      await fireEvent(
        screen.getByTestId("stat-volume"),
        "layout",
        layout(103, 100)
      );
      await fireEvent(screen.getByTestId("stat-max"), "layout", layout(203, 100));
    };
    const settle = async (ms: number) => {
      await act(async () => {
        jest.advanceTimersByTime(ms);
      });
    };

    /** The control holding its own value, as a screen would. */
    const Harness = () => {
      const [value, setValue] = useState<Stat>("volume");
      return (
        <SegmentedControl<Stat>
          options={options}
          value={value}
          onChange={setValue}
        />
      );
    };

    it("carries the fill on the option until it is measured, then on a thumb at the option's place", async () => {
      await renderControl();
      expect(screen.queryByTestId("segment-thumb")).toBeNull();
      await measure();
      await settle(FRAME);
      const thumb = screen.getByTestId("segment-thumb");
      // Its first place isn't readable here: Reanimated's Jest updater only
      // reports changes made after the view mounted (the next two tests read
      // the place after a slide and a re-measure; the first is checked on the
      // simulator).
      expect(flat(thumb)).toMatchObject({
        position: "absolute",
        top: borderWidth,
        bottom: borderWidth,
        borderRadius: borderRadius - borderWidth,
        backgroundColor: c.backgroundControl,
      });
      expect(
        flat(screen.getByTestId("stat-volume")).backgroundColor
      ).toBeUndefined();
    });

    it("slides to the new option when the choice changes", async () => {
      await renderThemed(<Harness />);
      await measure();
      await settle(FRAME);
      await fireEvent.press(screen.getByTestId("stat-max"));
      expect(screen.getByTestId("stat-max")).toHaveProp("accessibilityState", {
        selected: true,
      });
      // Part way: still between the two options.
      await settle(THUMB_SLIDE.duration / 2);
      const midway = readStyle(screen.getByTestId("segment-thumb")).left ?? 0;
      expect(midway).toBeGreaterThan(103);
      expect(midway).toBeLessThan(203);
      await settle(THUMB_SLIDE.duration);
      expect(readStyle(screen.getByTestId("segment-thumb"))).toMatchObject({
        left: 203,
        width: 100,
      });
    });

    it("moves at once, without a slide, when the selected option is measured again (a new width)", async () => {
      await renderControl();
      await measure();
      await fireEvent(
        screen.getByTestId("stat-volume"),
        "layout",
        layout(153, 150)
      );
      await settle(FRAME);
      expect(readStyle(screen.getByTestId("segment-thumb"))).toMatchObject({
        left: 153,
        width: 150,
      });
    });
  });

  it("shrinks long labels only with fitLabels", async () => {
    await renderControl({ fitLabels: true });
    expect(screen.getByText("Max. Weight")).toHaveProp(
      "adjustsFontSizeToFit",
      true
    );
    expect(screen.getByText("Max. Weight")).toHaveProp("minimumFontScale", 0.7);
    await screen.unmount();

    await renderControl();
    expect(
      screen.getByText("Max. Weight").props.adjustsFontSizeToFit
    ).toBeFalsy();
  });

  it("draws a form field: a label above that also names the group, a caption and an error under", async () => {
    await renderControl({
      label: "Statistic",
      caption: "Shown on each set.",
      error: "Pick one",
    });
    expect(screen.getByText("Statistic")).toBeOnTheScreen();
    expect(screen.getByLabelText("Statistic")).toHaveProp(
      "accessibilityRole",
      "tablist"
    );
    expect(screen.getByText("Shown on each set.")).toBeOnTheScreen();
    expect(screen.getByText("Pick one")).toBeOnTheScreen();
  });

  it("is the track alone without a label, caption or error", async () => {
    await renderControl();
    expect(screen.toJSON()).toMatchObject({
      props: { accessibilityRole: "tablist" },
    });
  });

  it("gives each tab its own hint and reports the track layout", async () => {
    const onLayout = jest.fn();
    await renderThemed(
      <SegmentedControl
        size="small"
        width="fit"
        options={[
          {
            value: "all",
            label: "History",
            testID: "all",
            accessibilityHint: "Every time",
          },
          { value: "day", label: "Day", testID: "day" },
        ]}
        value="all"
        onChange={jest.fn()}
        accessibilityLabel="Timescale"
        onLayout={onLayout}
      />
    );
    expect(screen.getByTestId("all")).toHaveProp(
      "accessibilityHint",
      "Every time"
    );
    expect(screen.getByTestId("day").props.accessibilityHint).toBeUndefined();
    expect(screen.getByLabelText("Timescale")).toHaveProp("onLayout", onLayout);
  });

  it("keeps a fit option as wide selected as not, so the control never changes width", async () => {
    await renderControl({ width: "fit", size: "small" });
    // Each option is sized by invisible copies of its label at both weights,
    // the shown label over them.
    const holders = screen.getAllByText("1RM", { includeHiddenElements: true });
    expect(holders).toHaveLength(3);
    const [holder, flatHolder, shown] = holders;
    // Hidden by opacity: Android drew a `color: 'transparent'` copy in black.
    expect(flat(holder)).toMatchObject({
      opacity: 0,
      fontWeight: typography.p1.fontWeight,
    });
    expect(flat(holder).color).not.toBe("transparent");
    expect(holder).toHaveProp("accessibilityElementsHidden", true);
    // The unselected weight counts too, for a theme whose selected weight is
    // the lighter one.
    expect(flat(flatHolder)).toMatchObject({ opacity: 0, maxHeight: 0 });
    expect(flat(flatHolder).fontWeight).toBe(flat(shown).fontWeight);
    expect(flatHolder).toHaveProp("accessibilityElementsHidden", true);
    // The tab reads its label once.
    expect(screen.getByTestId("stat-oneRM")).toHaveAccessibleName("1RM");
  });

  it("gives a fit option's shown label the option's side padding to spare, so Android's rounding can't cut it", async () => {
    await renderControl({ width: "fit", size: "small" });
    const shown = screen.getAllByText("1RM", { includeHiddenElements: true })[2];
    let box = shown.parent;
    while (
      box &&
      !(
        typeof box.type === "string" &&
        StyleSheet.flatten(box.props.style)?.position === "absolute"
      )
    ) {
      box = box.parent;
    }
    expect(StyleSheet.flatten(box?.props.style)).toMatchObject({
      left: -b * 2,
      right: -b * 2,
    });
  });
});

describe("FormSegmentedControl", () => {
  it("holds the value in the form: the initial value selected, a press selects the new one", async () => {
    await renderThemed(
      <Form>
        <FormSegmentedControl<Stat>
          name="stat"
          label="Statistic"
          initialValue="oneRM"
          options={options}
        />
      </Form>
    );
    expect(screen.getByTestId("stat-oneRM")).toHaveProp("accessibilityState", {
      selected: true,
    });
    await fireEvent.press(screen.getByText("Volume"));
    expect(screen.getByTestId("stat-volume")).toHaveProp("accessibilityState", {
      selected: true,
    });
    expect(screen.getByTestId("stat-oneRM")).toHaveProp("accessibilityState", {
      selected: false,
    });
  });
});
