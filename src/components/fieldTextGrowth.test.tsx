import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from "@jest/globals";
import React from "react";
import { Dimensions, StyleSheet, ViewStyle } from "react-native";
import { act, render, screen } from "@testing-library/react-native";
import { getAnimatedStyle } from "react-native-reanimated";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { TextInput } from "./TextInput";
import { SelectInput } from "./SelectInput";
import { DateTimeInput } from "./DateTimeInput";

// Reanimated types this as taking nothing outside Jest; under Jest it reads a
// component's animated style.
const readAnimatedStyle = getAnimatedStyle as unknown as (component: unknown) => {
  transform: { translateY: number }[];
};

type Node = { props: { style?: unknown }; parent: Node | null };

const flat = (node: Node | null) =>
  StyleSheet.flatten(node?.props.style as ViewStyle) ?? {};

// React Native's Jest setup reports a font scale of 2; each test sets its own.
const setFontScale = (fontScale: number) =>
  act(() => {
    Dimensions.set({
      window: { ...Dimensions.get("window"), fontScale },
      screen: { ...Dimensions.get("screen"), fontScale },
    });
  });

const settle = () =>
  act(async () => {
    jest.advanceTimersByTime(500);
  });

// The label's host Text, the label container round it and the box round that.
const measure = async (label: string, value: string) => {
  await settle();
  const labelNode = screen.getByText(label) as unknown as Node;
  const box = labelNode.parent?.parent ?? null;
  const valueNode = screen.getByText(value) as unknown as Node;
  return {
    height: flat(box).height,
    labelTop: flat(labelNode.parent).top,
    labelY: readAnimatedStyle(labelNode).transform[0].translateY,
    valueY: readAnimatedStyle(valueNode.parent).transform[0].translateY,
  };
};

// The pickers' Sheet reads the safe area.
const METRICS = {
  frame: { x: 0, y: 0, width: 402, height: 874 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};
const withSafeArea = (children: React.ReactNode) => (
  <SafeAreaProvider initialMetrics={METRICS}>{children}</SafeAreaProvider>
);

const fields = {
  TextInput: () => (
    <TextInput label="Reps" value="8" disabled onChangeText={() => {}} />
  ),
  SelectInput: () => (
    <SelectInput
      label="Reps"
      options={[{ label: "8", value: 8, selected: true }]}
      onChange={() => {}}
    />
  ),
  DateTimeInput: () => (
    <DateTimeInput label="Reps" value={new Date(2026, 11, 12)} mode="time" />
  ),
};
const valueText = {
  TextInput: "8",
  SelectInput: "8",
  DateTimeInput: "12:00 AM",
};

describe.each(Object.keys(fields) as (keyof typeof fields)[])(
  "%s at large text",
  (name) => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    const Field = fields[name];

    it("is laid out as before at 1×", async () => {
      await setFontScale(1);
      await render(withSafeArea(<Field />));
      const today = await measure("Reps", valueText[name]);
      expect(today.height).toBe(50);
      expect(today.labelY).toBe(-10);
      expect(today.valueY).toBe(7);
      if (name === "TextInput") {
        expect(today.labelTop).toBe(12.5);
      }
    });

    it("is laid out as before below 1×", async () => {
      await setFontScale(0.85);
      await render(withSafeArea(<Field />));
      const small = await measure("Reps", valueText[name]);
      expect(small.height).toBe(50);
      expect(small.labelY).toBe(-10);
      expect(small.valueY).toBe(7);
    });

    it.each([
      [1.5, 70],
      [2, 90],
    ])("grows at %p× to %p pt", async (fontScale, height) => {
      await setFontScale(fontScale);
      await render(withSafeArea(<Field />));
      const grown = await measure("Reps", valueText[name]);
      const extra = fontScale - 1;
      expect(grown.height).toBe(height);
      // The raised label keeps its top: it rests half a line lower and lifts
      // that much further.
      expect(grown.labelY).toBe(-10 - 10 * extra);
      if (name === "TextInput") {
        expect(grown.labelTop).toBe(12.5 + 10 * extra);
      }
      // The value moves down by half the label line's growth.
      expect(grown.valueY).toBe(7 + 10 * extra);
    });

    it("lays out again when the text size changes", async () => {
      await setFontScale(1);
      await render(withSafeArea(<Field />));
      expect((await measure("Reps", valueText[name])).height).toBe(50);
      await setFontScale(2);
      expect((await measure("Reps", valueText[name])).height).toBe(90);
    });
  }
);

describe("multiline TextInput at large text", () => {
  it("grows in proportion and keeps its label's offsets", async () => {
    jest.useFakeTimers();
    for (const [fontScale, height] of [
      [1, 125],
      [2, 225],
    ]) {
      await setFontScale(fontScale);
      const { unmount } = await render(
        <TextInput label="Notes" value="Grip" multiline disabled />
      );
      const field = await measure("Notes", "Grip");
      expect(field.height).toBe(height);
      expect(field.labelTop).toBe(5);
      expect(field.labelY).toBe(-10);
      expect(field.valueY).toBe(7);
      await unmount();
    }
    jest.useRealTimers();
  });
});
