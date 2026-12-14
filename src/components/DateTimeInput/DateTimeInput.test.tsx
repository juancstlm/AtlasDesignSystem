import { afterEach, describe, expect, it, jest } from "@jest/globals";
import { Platform } from "react-native";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import * as Picker from "@react-native-community/datetimepicker";

import DateTimeInput from "./DateTimeInput";

/**
 * On Android the date picker is a system dialog, not an inline view. Inside
 * the native sheet it opened under the sheet's scrim and could not be used, so
 * Android opens the dialog straight from the field and skips the sheet.
 */
const onPlatform = async (os: "ios" | "android", run: () => Promise<void>) => {
  const original = Object.getOwnPropertyDescriptor(Platform, "OS");
  Object.defineProperty(Platform, "OS", { configurable: true, value: os });
  try {
    await run();
  } finally {
    if (original) Object.defineProperty(Platform, "OS", original);
  }
};

type OpenArgs = {
  value: Date;
  mode?: string;
  display?: string;
  onChange?: (event: { type: string }, date?: Date) => void;
};

const VALUE = new Date(2026, 11, 13);
const PICKED = new Date(2026, 11, 24);

const renderInput = async (
  props: Partial<Parameters<typeof DateTimeInput>[0]> = {}
) => {
  const onChange = jest.fn<(d: Date) => void>();
  const onSave = jest.fn<(d: Date) => void>();
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 402, height: 874 },
        insets: { top: 62, left: 0, right: 0, bottom: 34 },
      }}
    >
      <DateTimeInput
        label="Date of birth"
        testID="dob"
        value={VALUE}
        onChange={onChange}
        onSave={onSave}
        {...props}
      />
    </SafeAreaProvider>
  );
  return { onChange, onSave };
};

describe("DateTimeInput picker", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("Android: the field opens the system dialog, not a sheet", async () => {
    await onPlatform("android", async () => {
      const open = jest
        .spyOn(Picker.DateTimePickerAndroid, "open")
        .mockImplementation(() => {});
      const { onChange, onSave } = await renderInput();
      expect(screen.queryByTestId("form-sheet-mock")).toBeNull();

      await fireEvent.press(screen.getByText("Date of birth"));
      expect(open).toHaveBeenCalledTimes(1);
      const args = open.mock.calls[0][0] as unknown as OpenArgs;
      expect(args.value).toBe(VALUE);
      expect(args.mode).toBe("date");
      expect(args.display).toBe("spinner");

      // OK in the dialog saves the picked date.
      args.onChange?.({ type: "set" }, PICKED);
      expect(onChange).toHaveBeenCalledWith(PICKED);
      expect(onSave).toHaveBeenCalledWith(PICKED);
    });
  });

  it("Android: cancelling the dialog changes nothing", async () => {
    await onPlatform("android", async () => {
      const open = jest
        .spyOn(Picker.DateTimePickerAndroid, "open")
        .mockImplementation(() => {});
      const { onChange, onSave } = await renderInput();
      await fireEvent.press(screen.getByText("Date of birth"));
      const args = open.mock.calls[0][0] as unknown as OpenArgs;
      args.onChange?.({ type: "dismissed" }, VALUE);
      expect(onChange).not.toHaveBeenCalled();
      expect(onSave).not.toHaveBeenCalled();
    });
  });

  it.each<["time" | "countdown" | "datetime", "date" | "time"]>([
    ["time", "time"],
    ["countdown", "time"],
    ["datetime", "date"],
  ])("Android: mode %s opens the %s dialog", async (mode, expected) => {
    await onPlatform("android", async () => {
      const open = jest
        .spyOn(Picker.DateTimePickerAndroid, "open")
        .mockImplementation(() => {});
      await renderInput({ mode });
      await fireEvent.press(screen.getByText("Date of birth"));
      expect((open.mock.calls[0][0] as unknown as OpenArgs).mode).toBe(
        expected
      );
    });
  });

  it("iOS: the field opens the sheet with the label as its title", async () => {
    await onPlatform("ios", async () => {
      const open = jest
        .spyOn(Picker.DateTimePickerAndroid, "open")
        .mockImplementation(() => {});
      await renderInput();
      expect(screen.getByTestId("form-sheet-mock").props.isOpen).toBe(false);
      await fireEvent.press(screen.getByText("Date of birth"));
      expect(screen.getByTestId("form-sheet-mock").props.isOpen).toBe(true);
      expect(
        screen.getByRole("header", { name: "Date of birth" })
      ).toBeTruthy();
      expect(open).not.toHaveBeenCalled();
    });
  });

  it("iOS: Save saves the shown date and closes; Cancel closes without saving", async () => {
    await onPlatform("ios", async () => {
      const { onSave } = await renderInput();
      const sheet = () => screen.getByTestId("form-sheet-mock");
      await fireEvent.press(screen.getByText("Date of birth"));
      await fireEvent.press(screen.getByRole("button", { name: "Cancel" }));
      expect(onSave).not.toHaveBeenCalled();
      expect(sheet().props.isOpen).toBe(false);

      await fireEvent.press(screen.getAllByText("Date of birth")[0]);
      await fireEvent.press(screen.getByRole("button", { name: "Save" }));
      expect(onSave).toHaveBeenCalledWith(VALUE);
      expect(sheet().props.isOpen).toBe(false);
    });
  });
});
