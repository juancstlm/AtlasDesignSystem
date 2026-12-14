import { describe, expect, it, jest } from "@jest/globals";
import React from "react";
import { StyleSheet, View, ViewStyle } from "react-native";
import { fireEvent, render, screen } from "@testing-library/react-native";

import { ThemeContext } from "../../context";
import { ATLAS_LIGHT } from "../../themes";
import { AtlasTheme } from "../../types";
import { OptionCard } from "../OptionCard";

import RadioOptionItem, { RadioOptionItemProps } from "./RadioOptionItem";

// Owner: "pull the component out of the sheet, make it a standalone
// component and it will replace the one in the radio option page". The
// standalone radio is the bordered option the picker sheets draw: grey
// border, blue when selected, a title and a subtitle, the ring on the right.

const THEME: AtlasTheme = {
  ...ATLAS_LIGHT,
  colors: {
    ...ATLAS_LIGHT.colors,
    primary: "#000001",
    border: "#00000c",
    foregroundLowContrast: "#000008",
    foregroundHighContrast: "#000007",
  },
};

const renderItem = (props: Partial<RadioOptionItemProps<string>> = {}) =>
  render(
    <ThemeContext.Provider value={THEME}>
      <RadioOptionItem
        testID="item"
        option={{ label: "Strength", value: "strength", selected: false }}
        {...props}
      />
    </ThemeContext.Provider>
  );

const flat = (testID: string) =>
  StyleSheet.flatten(screen.getByTestId(testID).props.style) as ViewStyle;

describe("RadioOptionItem", () => {
  it("is the sheet's bordered option: the same styles OptionCard draws", async () => {
    await renderItem({
      option: { label: "Strength", value: "strength", selected: true },
    });
    const item = flat("item");
    await render(
      <ThemeContext.Provider value={THEME}>
        <OptionCard testID="card" label="Strength" selected />
      </ThemeContext.Provider>
    );
    expect(item).toEqual(flat("card"));
  });

  it("has a grey border, blue when selected", async () => {
    await renderItem();
    expect(flat("item").borderColor).toBe(THEME.colors.border);
    await renderItem({
      option: { label: "Strength", value: "strength", selected: true },
    });
    expect(flat("item").borderColor).toBe(THEME.colors.primary);
  });

  it("shows a title and a subtitle, and is a radio named by both", async () => {
    await renderItem({
      option: {
        label: "Strength",
        value: "strength",
        selected: true,
        description: "Heavy sets, long rests",
      },
    });
    expect(screen.getByText("Strength")).toBeTruthy();
    expect(screen.getByText("Heavy sets, long rests")).toBeTruthy();
    const radio = screen.getByRole("radio", {
      name: "Strength, Heavy sets, long rests",
    });
    expect(radio.props.accessibilityState).toEqual(
      expect.objectContaining({ selected: true })
    );
  });

  it("calls onPress with the option's value", async () => {
    const onPress = jest.fn();
    await renderItem({ onPress });
    await fireEvent.press(screen.getByTestId("item"));
    expect(onPress).toHaveBeenCalledWith("strength");
  });

  it.each([
    ["the disabled prop", { disabled: true }],
    [
      "option.disabled",
      {
        option: {
          label: "Strength",
          value: "strength",
          selected: false,
          disabled: true,
        },
      },
    ],
  ])("can't be pressed with %s", async (_, props) => {
    const onPress = jest.fn();
    await renderItem({ onPress, ...props });
    await fireEvent.press(screen.getByTestId("item"));
    expect(onPress).not.toHaveBeenCalled();
    expect(screen.getByTestId("item").props.accessibilityState).toEqual(
      expect.objectContaining({ disabled: true })
    );
  });

  it("renderItem draws custom content in place of the title", async () => {
    await renderItem({
      renderItem: () => <View testID="swatch" />,
    });
    expect(screen.getByTestId("swatch")).toBeTruthy();
    expect(screen.queryByText("Strength")).toBeNull();
    expect(screen.getByRole("radio", { name: "Strength" })).toBeTruthy();
  });
});
