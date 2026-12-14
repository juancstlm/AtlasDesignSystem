import { describe, expect, it, jest } from "@jest/globals";
import React from "react";
import { fireEvent, render, screen, within } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { AtlasLabelsContext } from "../context";

import { Text } from "./Text";
import { Option } from "./SelectInput/types";
import { RadioOptionInput } from "./RadioOptionInput";
import { SelectInput } from "./SelectInput";
import { CheckboxOptionInput } from "./CheckboxOptionInput";

/**
 * The picker sheets (owner picks, plan 2026-12-14_radio-cards): the options
 * are option cards (radio cards for Radio and Select, checkbox cards for
 * Checkbox); a tap only selects; Cancel / Save at the bottom; Save saves and
 * closes, Cancel (or a swipe) throws the pick away.
 *
 * The sheet is the shared FormSheet mock (jest/formSheetMock.js): a View with
 * testID "form-sheet-mock" carrying `isOpen`, which renders its children.
 */

const METRICS = {
  frame: { x: 0, y: 0, width: 402, height: 874 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

const OPTIONS: Option<string>[] = [
  { label: "Beginner", value: "beginner", selected: true },
  { label: "Advanced", value: "advanced", selected: false },
  {
    label: "Coach",
    value: "coach",
    selected: false,
    description: "Plans for others",
    disabled: true,
  },
];

type RenderOption = (
  option: Option<string>,
  onPress: (option: Option<string>) => void
) => React.ReactNode;

type Single = {
  name: string;
  render: (onChange: (o: Option<string>) => void, renderOption?: RenderOption) => React.ReactElement;
};

const SINGLE: Single[] = [
  {
    name: "RadioOptionInput",
    render: (onChange, renderOption) => (
      <RadioOptionInput
        label="Experience"
        options={OPTIONS}
        onChange={onChange}
        renderOption={renderOption}
      />
    ),
  },
  {
    name: "SelectInput",
    render: (onChange, renderOption) => (
      <SelectInput
        label="Experience"
        options={OPTIONS}
        onChange={onChange}
        renderOption={renderOption}
      />
    ),
  },
];

const mount = (ui: React.ReactElement) =>
  render(<SafeAreaProvider initialMetrics={METRICS}>{ui}</SafeAreaProvider>);

const sheet = () => screen.getByTestId("form-sheet-mock");
// The field shows the saved option's label; the sheet's cards come after it.
const openSheet = () => fireEvent.press(screen.getAllByText("Beginner")[0]);
const inSheet = () => within(sheet());
const press = (role: "radio" | "checkbox" | "button", name: string) =>
  fireEvent.press(inSheet().getByRole(role, { name }));
const stateOf = (role: "radio" | "checkbox", name: string) =>
  inSheet().getByRole(role, { name }).props.accessibilityState;

describe.each(SINGLE)("$name sheet", ({ render: ui }) => {
  const setup = async (renderOption?: RenderOption) => {
    const onChange = jest.fn<(o: Option<string>) => void>();
    await mount(ui(onChange, renderOption));
    return { onChange };
  };

  it("opens with the label as the title and the options as radio cards", async () => {
    await setup();
    expect(sheet().props.isOpen).toBe(false);
    await openSheet();
    expect(sheet().props.isOpen).toBe(true);
    expect(inSheet().getByRole("header", { name: "Experience" })).toBeTruthy();
    expect(inSheet().getAllByRole("radio")).toHaveLength(3);
    expect(stateOf("radio", "Beginner")).toEqual(
      expect.objectContaining({ selected: true })
    );
    expect(stateOf("radio", "Advanced")).toEqual(
      expect.objectContaining({ selected: false })
    );
  });

  it("shows a description, and a disabled option can't be picked", async () => {
    await setup();
    await openSheet();
    const name = "Coach, Plans for others";
    expect(stateOf("radio", name)).toEqual(
      expect.objectContaining({ disabled: true })
    );
    await press("radio", name);
    expect(stateOf("radio", name)).toEqual(
      expect.objectContaining({ selected: false })
    );
  });

  it("a tap only selects; Save saves the pick and closes", async () => {
    const { onChange } = await setup();
    await openSheet();
    await press("radio", "Advanced");
    expect(onChange).not.toHaveBeenCalled();
    expect(sheet().props.isOpen).toBe(true);
    expect(stateOf("radio", "Advanced")).toEqual(
      expect.objectContaining({ selected: true })
    );
    await press("button", "Save");
    expect(onChange).toHaveBeenCalledWith(OPTIONS[1]);
    expect(sheet().props.isOpen).toBe(false);
  });

  it("Cancel throws the pick away, and the sheet reopens on the saved option", async () => {
    const { onChange } = await setup();
    await openSheet();
    await press("radio", "Advanced");
    await press("button", "Cancel");
    expect(onChange).not.toHaveBeenCalled();
    expect(sheet().props.isOpen).toBe(false);
    await openSheet();
    expect(stateOf("radio", "Beginner")).toEqual(
      expect.objectContaining({ selected: true })
    );
  });

  it("a swipe down throws the pick away too", async () => {
    const { onChange } = await setup();
    await openSheet();
    await press("radio", "Advanced");
    await fireEvent(sheet(), "nativeDismiss");
    expect(onChange).not.toHaveBeenCalled();
    expect(sheet().props.isOpen).toBe(false);
  });

  it("Save with nothing changed saves the current option (Save is always enabled)", async () => {
    const { onChange } = await setup();
    await openSheet();
    await press("button", "Save");
    expect(onChange).toHaveBeenCalledWith(OPTIONS[0]);
  });

  it("renderOption gets the draft and picks through it", async () => {
    const { onChange } = await setup((option, onPress) => (
      <Text key={option.value} onPress={() => onPress(option)}>
        {`${option.label}${option.selected ? " (picked)" : ""}`}
      </Text>
    ));
    await openSheet();
    expect(inSheet().getByText("Beginner (picked)")).toBeTruthy();
    await fireEvent.press(inSheet().getByText("Advanced"));
    expect(inSheet().getByText("Advanced (picked)")).toBeTruthy();
    expect(onChange).not.toHaveBeenCalled();
    await press("button", "Save");
    expect(onChange).toHaveBeenCalledWith(OPTIONS[1]);
  });
});

describe("CheckboxOptionInput sheet", () => {
  const setup = async () => {
    const onChange = jest.fn<(values: string[]) => void>();
    await mount(
      <CheckboxOptionInput label="Experience" options={OPTIONS} onChange={onChange} />
    );
    return { onChange };
  };

  it("shows the options as checkbox cards, the saved ones checked", async () => {
    await setup();
    await openSheet();
    expect(inSheet().getAllByRole("checkbox")).toHaveLength(3);
    expect(stateOf("checkbox", "Beginner")).toEqual(
      expect.objectContaining({ checked: true })
    );
    expect(stateOf("checkbox", "Advanced")).toEqual(
      expect.objectContaining({ checked: false })
    );
  });

  it("taps toggle the draft; Save saves it and closes", async () => {
    const { onChange } = await setup();
    await openSheet();
    await press("checkbox", "Advanced");
    await press("checkbox", "Beginner");
    expect(onChange).not.toHaveBeenCalled();
    await press("button", "Save");
    expect(onChange).toHaveBeenCalledWith(["advanced"]);
    expect(sheet().props.isOpen).toBe(false);
  });

  it("Cancel throws the draft away", async () => {
    const { onChange } = await setup();
    await openSheet();
    await press("checkbox", "Advanced");
    await press("button", "Cancel");
    expect(onChange).not.toHaveBeenCalled();
    await openSheet();
    expect(stateOf("checkbox", "Advanced")).toEqual(
      expect.objectContaining({ checked: false })
    );
  });
});

describe("picker sheets take their words from AtlasLabelsContext", () => {
  it("Guardar / Cancelar", async () => {
    await mount(
      <AtlasLabelsContext.Provider value={{ save: "Guardar", cancel: "Cancelar" }}>
        <RadioOptionInput label="Experience" options={OPTIONS} onChange={jest.fn()} />
      </AtlasLabelsContext.Provider>
    );
    await openSheet();
    expect(inSheet().getByRole("button", { name: "Guardar" })).toBeTruthy();
    expect(inSheet().getByRole("button", { name: "Cancelar" })).toBeTruthy();
  });
});
