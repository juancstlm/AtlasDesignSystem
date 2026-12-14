import { describe, expect, it, jest } from "@jest/globals";
import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { RadioOptionInput } from "./RadioOptionInput";

const METRICS = {
  frame: { x: 0, y: 0, width: 402, height: 874 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

const OPTIONS = [
  { label: "Beginner", value: "beginner", selected: true },
  { label: "Advanced", value: "advanced", selected: false },
];

// The sheet is the shared FormSheet mock (jest/formSheetMock.js): a View with
// testID "form-sheet-mock" that renders its children only while open.
describe("RadioOptionInput", () => {
  it("opens its sheet with the label as the sheet's title, and closes on a pick", async () => {
    const onChange = jest.fn();
    await render(
      <SafeAreaProvider initialMetrics={METRICS}>
        <RadioOptionInput
          label="Experience"
          options={OPTIONS}
          onChange={onChange}
        />
      </SafeAreaProvider>
    );
    const sheet = () => screen.getByTestId("form-sheet-mock");
    expect(sheet().props.isOpen).toBe(false);
    expect(within(sheet()).queryByRole("header")).toBeNull();

    await fireEvent.press(screen.getByText("Beginner"));
    expect(sheet().props.isOpen).toBe(true);
    expect(
      within(sheet()).getByRole("header", { name: "Experience" })
    ).toBeTruthy();

    await fireEvent.press(within(sheet()).getByText("Advanced"));
    expect(onChange).toHaveBeenCalledWith(OPTIONS[1]);
    expect(sheet().props.isOpen).toBe(false);
  });
});
