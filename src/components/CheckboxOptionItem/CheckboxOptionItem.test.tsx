import { describe, expect, it, jest } from "@jest/globals";
import React from "react";
import { StyleSheet, View, ViewStyle } from "react-native";
import { fireEvent, render, screen } from "@testing-library/react-native";

import { ThemeContext } from "../../context";
import { ATLAS_LIGHT } from "../../themes";
import { AtlasTheme } from "../../types";
import { OptionCard } from "../OptionCard";

import CheckboxOptionItem, { CheckboxOptionItemProps } from "./CheckboxOptionItem";

// Same as RadioOptionItem (owner pick 3A): the standalone checkbox is the
// bordered option the Checkbox picker sheet lists, with a checkbox.

const THEME: AtlasTheme = {
  ...ATLAS_LIGHT,
  colors: {
    ...ATLAS_LIGHT.colors,
    primary: "#000001",
    border: "#00000c",
  },
};

const renderItem = (props: Partial<CheckboxOptionItemProps<string>> = {}) =>
  render(
    <ThemeContext.Provider value={THEME}>
      <CheckboxOptionItem
        testID="item"
        option={{ label: "Chest", value: "chest", selected: false }}
        {...props}
      />
    </ThemeContext.Provider>
  );

const flat = (testID: string) =>
  StyleSheet.flatten(screen.getByTestId(testID).props.style) as ViewStyle;

describe("CheckboxOptionItem", () => {
  it("is the sheet's bordered option: the same styles OptionCard draws", async () => {
    await renderItem({
      option: { label: "Chest", value: "chest", selected: true },
    });
    const item = flat("item");
    await render(
      <ThemeContext.Provider value={THEME}>
        <OptionCard testID="card" variant="checkbox" label="Chest" selected />
      </ThemeContext.Provider>
    );
    expect(item).toEqual(flat("card"));
  });

  it("has a grey border, the accent when checked, and a checkbox role", async () => {
    await renderItem();
    expect(flat("item").borderColor).toBe(THEME.colors.border);
    expect(
      screen.getByRole("checkbox", { name: "Chest" }).props.accessibilityState
    ).toEqual(expect.objectContaining({ checked: false }));
    await renderItem({
      option: { label: "Chest", value: "chest", selected: true },
    });
    expect(flat("item").borderColor).toBe(THEME.colors.primary);
  });

  it("shows the subtitle from option.description", async () => {
    await renderItem({
      option: {
        label: "Chest",
        value: "chest",
        selected: false,
        description: "12 exercises",
      },
    });
    expect(screen.getByText("12 exercises")).toBeTruthy();
  });

  it("calls onPress with the option's value, and not while disabled", async () => {
    const onPress = jest.fn();
    await renderItem({ onPress });
    await fireEvent.press(screen.getByTestId("item"));
    expect(onPress).toHaveBeenCalledWith("chest");
    onPress.mockClear();
    await renderItem({ onPress, disabled: true });
    await fireEvent.press(screen.getByTestId("item"));
    expect(onPress).not.toHaveBeenCalled();
  });

  it("renderItem draws custom content in place of the title", async () => {
    await renderItem({ renderItem: () => <View testID="pill" /> });
    expect(screen.getByTestId("pill")).toBeTruthy();
    expect(screen.queryByText("Chest")).toBeNull();
  });
});
