import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from "@jest/globals";
import { TextInput as RNTextInput } from "react-native";
import { act, render, screen } from "@testing-library/react-native";
import { getAnimatedStyle } from "react-native-reanimated";

import { LABEL_INTERPOLATION_OUTPUT_RANGE } from "../../constants/animations";

import TextInput from "./TextInput";

const [DROPPED, LIFTED] = LABEL_INTERPOLATION_OUTPUT_RANGE;

// Reanimated types this as taking nothing outside Jest; under Jest it reads a
// component's animated style.
const readAnimatedStyle = getAnimatedStyle as unknown as (component: unknown) => {
  transform: { translateY: number }[];
};

const field = (value: string) => (
  <TextInput label="Reps" value={value} onChangeText={() => {}} />
);

// Where the label sits once its animation has run: lifted above the text, or
// dropped over the empty field.
const labelOffset = async () => {
  await act(async () => {
    jest.advanceTimersByTime(500);
  });
  return readAnimatedStyle(screen.getByText("Reps")).transform[0].translateY;
};

const setFocused = (focused: boolean) =>
  jest.spyOn(RNTextInput.prototype, "isFocused").mockReturnValue(focused);

describe("TextInput label", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it("starts lifted over a value and dropped over an empty field", async () => {
    const filled = await render(field("8"));
    expect(await labelOffset()).toBe(LIFTED);
    await filled.unmount();

    await render(field(""));
    expect(await labelOffset()).toBe(DROPPED);
  });

  // An app that draws its own keypad changes `value` while the field has the
  // focus, and the native input never reports a text change.
  it("follows a value set from outside while the field has the focus", async () => {
    setFocused(true);
    const { rerender } = await render(field(""));
    expect(await labelOffset()).toBe(DROPPED);

    await rerender(field("8"));
    expect(await labelOffset()).toBe(LIFTED);

    await rerender(field(""));
    expect(await labelOffset()).toBe(DROPPED);
  });

  it("follows the value while the field doesn't have the focus", async () => {
    setFocused(false);
    const { rerender } = await render(field(""));
    await rerender(field("8"));
    expect(await labelOffset()).toBe(LIFTED);
  });
});
