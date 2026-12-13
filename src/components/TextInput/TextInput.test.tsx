import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from "@jest/globals";
import { Dimensions, TextInput as RNTextInput } from "react-native";
import {
  act,
  fireEvent,
  render,
  screen,
} from "@testing-library/react-native";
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

// React Native's Jest setup reports a font scale of 2, where the label lifts
// further (see fieldTextGrowth.test.tsx); these tests read the 1× offsets.
const atDefaultTextSize = () =>
  Dimensions.set({
    window: { ...Dimensions.get("window"), fontScale: 1 },
    screen: { ...Dimensions.get("screen"), fontScale: 1 },
  });

const setFocused = (focused: boolean) =>
  jest.spyOn(RNTextInput.prototype, "isFocused").mockReturnValue(focused);

describe("TextInput label", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    atDefaultTextSize();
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

describe("TextInput focus border", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  const readBorder = getAnimatedStyle as unknown as (component: unknown) => {
    borderColor: string;
  };

  // The border once its animation has run, on the box that holds the label.
  const borderAfter = async (event: "focus" | "blur") => {
    await fireEvent(screen.getByTestId("reps"), event);
    await act(async () => {
      jest.advanceTimersByTime(500);
    });
    return readBorder(screen.getByText("Reps").parent?.parent).borderColor;
  };

  const focusable = (props: {
    focusBorderColor?: string;
    error?: string;
    onFieldFocus?: () => void;
  }) => (
    <TextInput
      label="Reps"
      testId="reps"
      value="8"
      onChangeText={() => {}}
      {...props}
    />
  );

  const CUSTOM = "rgba(45, 115, 200, 1)";

  it("takes the caller's colour while focused and lets go of it on blur", async () => {
    await render(focusable({ focusBorderColor: "#2d73c8" }));
    expect(await borderAfter("focus")).toBe(CUSTOM);
    const blurred = await borderAfter("blur");
    expect(blurred).not.toBe(CUSTOM);
    expect(blurred).toMatch(/, 0\)$/);
  });

  it("keeps the theme's border colour without one", async () => {
    await render(focusable({}));
    const focused = await borderAfter("focus");
    expect(focused).not.toBe(CUSTOM);
    expect(focused).toMatch(/, 1\)$/);
  });

  it("shows an error's border over the caller's colour", async () => {
    await render(focusable({ focusBorderColor: "#2d73c8", error: "Required" }));
    const focused = await borderAfter("focus");
    expect(focused).not.toBe(CUSTOM);
    expect(focused).toMatch(/, 1\)$/);
  });
});

describe("TextInput onFieldFocus", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  const readBorder = getAnimatedStyle as unknown as (component: unknown) => {
    borderColor: string;
  };

  it("is called on focus and keeps the focus border", async () => {
    const onFieldFocus = jest.fn();
    await render(
      <TextInput
        label="Reps"
        testId="reps"
        value="8"
        onChangeText={() => {}}
        focusBorderColor="#2d73c8"
        onFieldFocus={onFieldFocus}
      />
    );
    await fireEvent(screen.getByTestId("reps"), "focus");
    await act(async () => {
      jest.advanceTimersByTime(500);
    });
    expect(onFieldFocus).toHaveBeenCalledTimes(1);
    expect(readBorder(screen.getByText("Reps").parent?.parent).borderColor).toBe(
      "rgba(45, 115, 200, 1)"
    );
  });
});
