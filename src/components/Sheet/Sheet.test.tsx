import { afterEach, describe, expect, it, jest } from "@jest/globals";
import React, { useEffect } from "react";
import {
  BackHandler,
  DeviceEventEmitter,
  Dimensions,
  Platform,
  StyleSheet,
  View,
} from "react-native";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { AtlasLabelsContext, ThemeContext } from "../../context";
import { ATLAS_LIGHT } from "../../themes";
import { AtlasTheme } from "../../types";
import { Text } from "../Text";

import Sheet, { SheetProps } from "./Sheet";

// FormSheet is the shared stand-in (jest/formSheetMock.js): like the real one
// it always renders its children, so the lazy mount and the unmount after the
// dismiss animation are the Sheet's own doing, as they are on a device.

type HostNode = {
  type: unknown;
  props: Record<string, unknown> & { style?: unknown };
};

const INSETS = { top: 62, left: 0, right: 0, bottom: 34 };
const NO_INSETS = { top: 0, left: 0, right: 0, bottom: 0 };

const renderSheet = async (
  props: Partial<SheetProps> = {},
  {
    theme,
    insets = INSETS,
  }: { theme?: AtlasTheme; insets?: typeof INSETS } = {}
) => {
  const setOpen = jest.fn<(open: boolean) => void>();
  const element = (next: Partial<SheetProps>) => (
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 402, height: 874 },
        insets,
      }}
    >
      <ThemeContext.Provider value={theme ?? ATLAS_LIGHT}>
        <Sheet open setOpen={setOpen} testID="sheet" {...next} />
      </ThemeContext.Provider>
    </SafeAreaProvider>
  );
  const result = await render(element(props));
  return {
    ...result,
    setOpen,
    rerenderWith: (next: Partial<SheetProps>) =>
      result.rerender(element({ ...props, ...next })),
  };
};

const formSheet = () =>
  screen.getByTestId("form-sheet-mock") as unknown as HostNode;

const flat = (node: HostNode | null) =>
  (StyleSheet.flatten(node?.props.style as never) ?? {}) as Record<
    string,
    unknown
  >;

const override = async (
  target: object,
  values: Record<string, unknown>,
  run: () => Promise<void>
) => {
  const originals = Object.keys(values).map(
    (key) => [key, Object.getOwnPropertyDescriptor(target, key)] as const
  );
  for (const [key, value] of Object.entries(values)) {
    Object.defineProperty(target, key, { configurable: true, value });
  }
  try {
    await run();
  } finally {
    for (const [key, descriptor] of originals) {
      if (descriptor) Object.defineProperty(target, key, descriptor);
    }
  }
};

const onIOS = (version: string, run: () => Promise<void>) =>
  override(Platform, { OS: "ios", Version: version }, run);
const onAndroid = (run: () => Promise<void>) =>
  override(Platform, { OS: "android", Version: 36 }, run);

const PLATFORMS: [string, (run: () => Promise<void>) => Promise<void>][] = [
  ["iOS 26", (run) => onIOS("26.0", run)],
  ["iOS 18", (run) => onIOS("18.6", run)],
  ["Android", onAndroid],
];

const scrollViews = (container: {
  queryAll: (p: (n: HostNode) => boolean) => HostNode[];
}) => container.queryAll((n) => n.type === "RCTScrollView");

describe("Sheet", () => {
  describe("content", () => {
    it("renders title, subtitle, children and footer while open", async () => {
      await renderSheet({
        title: "Stress level",
        subtitle: "How did today feel?",
        children: <Text>Moderate</Text>,
        footer: <Text>Save</Text>,
      });
      expect(screen.getByRole("header", { name: "Stress level" })).toBeTruthy();
      expect(screen.getByText("How did today feel?")).toBeTruthy();
      expect(screen.getByText("Moderate")).toBeTruthy();
      expect(screen.getByText("Save")).toBeTruthy();
    });

    it("draws the title as a centred h2 in foregroundHighContrast", async () => {
      await renderSheet({ title: "Stress level", subtitle: "Today" });
      const title = flat(screen.getByText("Stress level") as never);
      expect(title.textAlign).toBe("center");
      expect(title.color).toBe(ATLAS_LIGHT.colors.foregroundHighContrast);
      expect(title.fontSize).toBe(ATLAS_LIGHT.typography.h2.fontSize);
      const subtitle = flat(screen.getByText("Today") as never);
      expect(subtitle.textAlign).toBe("center");
      expect(subtitle.color).toBe(ATLAS_LIGHT.colors.foregroundLowContrast);
    });

    it("renders headerComponent in place of the title block", async () => {
      await renderSheet({
        title: "Ignored",
        headerComponent: <Text>Custom header</Text>,
      });
      expect(screen.getByText("Custom header")).toBeTruthy();
      expect(screen.queryByText("Ignored")).toBeNull();
    });

    it("mounts none of its content while closed", async () => {
      await renderSheet({
        open: false,
        title: "Stress level",
        children: <Text>Moderate</Text>,
        footer: <Text>Save</Text>,
      });
      expect(formSheet().props.isOpen).toBe(false);
      expect(screen.queryByTestId("sheet")).toBeNull();
      expect(screen.queryByText("Stress level")).toBeNull();
      expect(screen.queryByText("Moderate")).toBeNull();
      expect(screen.queryByText("Save")).toBeNull();
    });

    it("scrolls its children in a ScrollView that keeps taps and doesn't bounce", async () => {
      const { container } = await renderSheet({
        children: <Text>Moderate</Text>,
      });
      const [scroll] = scrollViews(container as never);
      expect(scroll).toBeTruthy();
      expect(scroll.props.keyboardShouldPersistTaps).toBe("handled");
      expect(scroll.props.bounces).toBe(false);
      expect(flat(scroll)).toMatchObject({ flexGrow: 0, flexShrink: 1 });
    });

    it("renders no ScrollView with disableScroll", async () => {
      const { container } = await renderSheet({
        disableScroll: true,
        children: <Text>Moderate</Text>,
      });
      expect(scrollViews(container as never)).toHaveLength(0);
      expect(screen.getByText("Moderate")).toBeTruthy();
    });

    it("pads the content box by baseSize×5, or not at all without defaultMargins", async () => {
      await onIOS("26.0", async () => {
        const { rerenderWith } = await renderSheet();
        expect(flat(screen.getByTestId("sheet") as never).padding).toBe(
          ATLAS_LIGHT.size.baseSize * 5
        );
        await rerenderWith({ defaultMargins: false });
        expect(flat(screen.getByTestId("sheet") as never).padding).toBe(0);
      });
    });

    it("applies containerStyle to the content box", async () => {
      await renderSheet({ containerStyle: { opacity: 0.5 } });
      expect(flat(screen.getByTestId("sheet") as never).opacity).toBe(0.5);
    });
  });

  describe("open and close", () => {
    it("calls setOpen(false) once on a native dismiss", async () => {
      const { setOpen } = await renderSheet({ children: <Text>Moderate</Text> });
      await fireEvent(screen.getByTestId("form-sheet-mock"), "nativeDismiss");
      expect(setOpen).toHaveBeenCalledTimes(1);
      expect(setOpen).toHaveBeenCalledWith(false);
    });

    it("passes open to the native sheet as isOpen", async () => {
      const { rerenderWith } = await renderSheet({ open: false });
      expect(formSheet().props.isOpen).toBe(false);
      await rerenderWith({ open: true });
      expect(formSheet().props.isOpen).toBe(true);
    });

    it("keeps the content mounted through a programmatic close until the sheet has disappeared", async () => {
      const unmounted = jest.fn<() => void>();
      const Child = () => {
        useEffect(() => unmounted, []);
        return <Text>Moderate</Text>;
      };
      const { rerenderWith, setOpen } = await renderSheet({
        children: <Child />,
      });

      await rerenderWith({ open: false });
      expect(formSheet().props.isOpen).toBe(false);
      expect(screen.getByText("Moderate")).toBeTruthy();
      expect(unmounted).not.toHaveBeenCalled();

      await fireEvent(screen.getByTestId("form-sheet-mock"), "didDisappear");
      expect(screen.queryByText("Moderate")).toBeNull();
      expect(unmounted).toHaveBeenCalledTimes(1);
      expect(setOpen).not.toHaveBeenCalled();
    });

    it("keeps the content when it reopens before the old sheet has disappeared", async () => {
      const { rerenderWith } = await renderSheet({
        children: <Text>Moderate</Text>,
      });
      await rerenderWith({ open: false });
      await rerenderWith({ open: true });
      await fireEvent(screen.getByTestId("form-sheet-mock"), "didDisappear");
      expect(screen.getByText("Moderate")).toBeTruthy();
    });
  });

  // The guard for a sheet holding unsaved edits. The native sheet does the
  // blocking (iOS only in react-native-screens 4.30); Sheet passes the flag
  // and the callback through and keeps closing from code working.
  describe("dismiss guard", () => {
    it("passes preventDismiss to the native sheet as preventNativeDismiss, false by default", async () => {
      const { rerenderWith } = await renderSheet();
      expect(formSheet().props.preventNativeDismiss).toBe(false);
      await rerenderWith({ preventDismiss: true });
      expect(formSheet().props.preventNativeDismiss).toBe(true);
      await rerenderWith({ preventDismiss: false });
      expect(formSheet().props.preventNativeDismiss).toBe(false);
    });

    it("calls onDismissPrevented, not setOpen, when a blocked swipe or backdrop tap is reported", async () => {
      await onIOS("26.0", async () => {
        const onDismissPrevented = jest.fn<() => void>();
        const { setOpen } = await renderSheet({
          preventDismiss: true,
          onDismissPrevented,
          children: <Text>Notes</Text>,
        });
        await fireEvent(
          screen.getByTestId("form-sheet-mock"),
          "nativeDismissPrevented"
        );
        expect(onDismissPrevented).toHaveBeenCalledTimes(1);
        expect(setOpen).not.toHaveBeenCalled();
        expect(formSheet().props.isOpen).toBe(true);
        expect(screen.getByText("Notes")).toBeTruthy();
      });
    });

    it("ignores a prevented event when no onDismissPrevented is given", async () => {
      const { setOpen } = await renderSheet({ preventDismiss: true });
      await fireEvent(
        screen.getByTestId("form-sheet-mock"),
        "nativeDismissPrevented"
      );
      expect(setOpen).not.toHaveBeenCalled();
    });

    it("still calls setOpen(false) on a native dismiss while preventDismiss is false", async () => {
      const onDismissPrevented = jest.fn<() => void>();
      const { setOpen } = await renderSheet({
        preventDismiss: false,
        onDismissPrevented,
      });
      await fireEvent(screen.getByTestId("form-sheet-mock"), "nativeDismiss");
      expect(setOpen).toHaveBeenCalledTimes(1);
      expect(setOpen).toHaveBeenCalledWith(false);
      expect(onDismissPrevented).not.toHaveBeenCalled();
    });

    it("closes from code (open={false}) while preventDismiss is true", async () => {
      const onDismissPrevented = jest.fn<() => void>();
      const { rerenderWith, setOpen } = await renderSheet({
        preventDismiss: true,
        onDismissPrevented,
        children: <Text>Notes</Text>,
      });
      await rerenderWith({ open: false });
      expect(formSheet().props.isOpen).toBe(false);
      expect(formSheet().props.preventNativeDismiss).toBe(true);

      await fireEvent(screen.getByTestId("form-sheet-mock"), "didDisappear");
      expect(screen.queryByText("Notes")).toBeNull();
      expect(setOpen).not.toHaveBeenCalled();
      expect(onDismissPrevented).not.toHaveBeenCalled();
    });

    // react-native-screens 4.30 leaves preventNativeDismiss unimplemented on
    // Android (FormSheetHostViewManager.setPreventNativeDismiss is a TODO),
    // and Back goes to the sheet's own dialog window, never to JS BackHandler.
    // So on Android Back, the scrim and a swipe still close the sheet and
    // report onNativeDismiss, which must keep the app's state in step.
    it("on Android still closes on a native dismiss and adds no BackHandler listener", async () => {
      await onAndroid(async () => {
        const addListener = jest.spyOn(BackHandler, "addEventListener");
        try {
          const onDismissPrevented = jest.fn<() => void>();
          const { setOpen } = await renderSheet({
            preventDismiss: true,
            onDismissPrevented,
          });
          expect(formSheet().props.preventNativeDismiss).toBe(true);
          expect(addListener).not.toHaveBeenCalled();

          await fireEvent(
            screen.getByTestId("form-sheet-mock"),
            "nativeDismiss"
          );
          expect(setOpen).toHaveBeenCalledTimes(1);
          expect(setOpen).toHaveBeenCalledWith(false);
          expect(onDismissPrevented).not.toHaveBeenCalled();
        } finally {
          addListener.mockRestore();
        }
      });
    });
  });

  describe("detents and height", () => {
    it("defaults detents to fitToContents", async () => {
      await renderSheet();
      expect(formSheet().props.detents).toBe("fitToContents");
    });

    it("passes number[] detents through and fills the detent", async () => {
      await renderSheet({ detents: [0.5, 1] });
      expect(formSheet().props.detents).toEqual([0.5, 1]);
      const box = flat(screen.getByTestId("sheet") as never);
      expect(box.maxHeight).toBeUndefined();
      expect(box.flex).toBe(1);
    });

    it("caps fitToContents content at the window minus the top inset and the iOS detent gap", async () => {
      const { height } = Dimensions.get("window");
      await onIOS("26.0", async () => {
        await renderSheet();
        expect(flat(screen.getByTestId("sheet") as never).maxHeight).toBe(
          height - INSETS.top - 10
        );
      });
      await onAndroid(async () => {
        await renderSheet();
        expect(flat(screen.getByTestId("sheet") as never).maxHeight).toBe(
          height - INSETS.top
        );
      });
    });
  });

  describe("native container", () => {
    it("leaves the container unset on iOS 26+ (system Liquid Glass)", async () => {
      await onIOS("26.0", async () => {
        await renderSheet();
        expect(formSheet().props.nativeContainerStyle).toBeUndefined();
        expect(formSheet().props.preferredCornerRadius).toBeUndefined();
      });
      await onIOS("27.1", async () => {
        await renderSheet();
        expect(formSheet().props.nativeContainerStyle).toBeUndefined();
      });
    });

    it("paints the container backgroundPrimary on iOS 18-25, corners left to the system", async () => {
      await onIOS("18.6", async () => {
        await renderSheet();
        expect(formSheet().props.nativeContainerStyle).toEqual({
          backgroundColor: ATLAS_LIGHT.colors.backgroundPrimary,
        });
        expect(formSheet().props.preferredCornerRadius).toBeUndefined();
      });
      await onIOS("25.4", async () => {
        await renderSheet();
        expect(formSheet().props.nativeContainerStyle).toEqual({
          backgroundColor: ATLAS_LIGHT.colors.backgroundPrimary,
        });
      });
    });

    it("paints the container backgroundPrimary on Android with the theme's borderRadius corners", async () => {
      await onAndroid(async () => {
        await renderSheet();
        expect(formSheet().props.nativeContainerStyle).toEqual({
          backgroundColor: ATLAS_LIGHT.colors.backgroundPrimary,
        });
        expect(formSheet().props.preferredCornerRadius).toBe(
          ATLAS_LIGHT.borderRadius
        );
      });
    });
  });

  describe("Android keyboard", () => {
    const pad = ATLAS_LIGHT.size.baseSize * 5;
    const showKeyboard = () =>
      act(async () => {
        DeviceEventEmitter.emit("keyboardDidShow", {
          endCoordinates: { height: 300, screenX: 0, screenY: 0, width: 0 },
        });
      });

    // RN's Keyboard module remembers the last event across tests.
    afterEach(async () => {
      await act(async () => {
        DeviceEventEmitter.emit("keyboardDidHide", {});
      });
    });

    it("pads the bottom by the nav bar inset, then by the keyboard while it is up", async () => {
      await onAndroid(async () => {
        await renderSheet();
        const bottom = () =>
          flat(screen.getByTestId("sheet") as never).paddingBottom;
        expect(bottom()).toBe(pad + INSETS.bottom);

        await showKeyboard();
        expect(bottom()).toBe(pad + 300);

        await act(async () => {
          DeviceEventEmitter.emit("keyboardDidHide", {});
        });
        expect(bottom()).toBe(pad + INSETS.bottom);
      });
    });

    it("pads by the keyboard when it is already up as the sheet opens", async () => {
      await onAndroid(async () => {
        const { rerenderWith } = await renderSheet({ open: false });
        await showKeyboard();
        await rerenderWith({ open: true });
        expect(flat(screen.getByTestId("sheet") as never).paddingBottom).toBe(
          pad + 300
        );
      });
    });

    it("keeps the consumer's own bottom padding under the keyboard", async () => {
      await onAndroid(async () => {
        await renderSheet({ containerStyle: { paddingBottom: 3 } });
        expect(flat(screen.getByTestId("sheet") as never).paddingBottom).toBe(
          3 + INSETS.bottom
        );
      });
    });

    it("ignores the keyboard on iOS (UIKit lifts the sheet)", async () => {
      await onIOS("26.0", async () => {
        await renderSheet();
        const before = flat(screen.getByTestId("sheet") as never).paddingBottom;
        await showKeyboard();
        const box = flat(screen.getByTestId("sheet") as never);
        expect(box.paddingBottom).toBe(before);
        expect(box.padding).toBe(pad);
      });
    });
  });

  // UIKit puts the bottom safe area under a custom (fitToContents) detent's
  // content, so the content's own bottom padding gives way to it: measured on
  // iOS 27, 25 pt of padding left 56 pt under the footer against the system
  // sheet's 36 pt. What's left is never less than baseSize.
  describe("iOS bottom padding", () => {
    const base = ATLAS_LIGHT.size.baseSize;
    const pad = base * 5;

    it.each([
      ["26.0", "iOS 26"],
      ["18.6", "iOS 18"],
    ])("fitToContents on %s gives the home-indicator inset back (%s)", async (version) => {
      await onIOS(version, async () => {
        await renderSheet();
        // pad 25 − inset 34 < baseSize, so baseSize.
        expect(flat(screen.getByTestId("sheet") as never).paddingBottom).toBe(base);
      });
    });

    it("keeps the full padding without a bottom inset (home-button phones)", async () => {
      await onIOS("26.0", async () => {
        await renderSheet({}, { insets: NO_INSETS });
        expect(flat(screen.getByTestId("sheet") as never).paddingBottom).toBe(pad);
      });
    });

    it("subtracts only part of the padding for a small inset", async () => {
      await onIOS("26.0", async () => {
        await renderSheet({}, { insets: { ...NO_INSETS, bottom: base * 2 } });
        expect(flat(screen.getByTestId("sheet") as never).paddingBottom).toBe(
          pad - base * 2
        );
      });
    });

    it("leaves fixed detents alone", async () => {
      await onIOS("26.0", async () => {
        await renderSheet({ detents: [0.5] });
        const box = flat(screen.getByTestId("sheet") as never);
        expect(box.paddingBottom).toBeUndefined();
        expect(box.padding).toBe(pad);
      });
    });

    it("adds nothing without default margins", async () => {
      await onIOS("26.0", async () => {
        await renderSheet({ defaultMargins: false });
        expect(flat(screen.getByTestId("sheet") as never).paddingBottom).toBe(0);
      });
    });
  });

  // D6: theme tokens only. Every colour token is unique and baseSize /
  // borderRadius are odd, so a literal colour, a hard-coded radius or a
  // spacing value that isn't baseSize × n can't pass by coincidence.
  describe("theme tokens only (D6)", () => {
    const COLOR_KEYS = Object.keys(ATLAS_LIGHT.colors) as (keyof AtlasTheme["colors"])[];
    const TOKEN_THEME: AtlasTheme = {
      ...ATLAS_LIGHT,
      size: { baseSize: 7 },
      borderRadius: 13,
      borderWidth: 3,
      colors: Object.fromEntries(
        COLOR_KEYS.map((key, i) => [
          key,
          `#${(0x102030 + i * 0x010101).toString(16).toUpperCase()}`,
        ])
      ) as AtlasTheme["colors"],
    };
    const themeColors = new Set(Object.values(TOKEN_THEME.colors));
    const SPACING = /^(padding|margin|gap|rowGap|columnGap)/;

    it.each(PLATFORMS)("uses only theme tokens on %s", async (_, onPlatform) => {
      await onPlatform(async () => {
        const { container } = await renderSheet(
          {
            title: "Title",
            subtitle: "Subtitle",
            children: <Text>Body</Text>,
            footer: <View />,
          },
          { theme: TOKEN_THEME, insets: NO_INSETS }
        );
        const nodes = (
          container as unknown as {
            queryAll: (p: (n: HostNode) => boolean) => HostNode[];
          }
        ).queryAll(() => true);
        expect(nodes.length).toBeGreaterThan(5);

        const colors: [string, unknown][] = [];
        const radii: [string, unknown][] = [];
        const spacing: [string, unknown][] = [];
        for (const node of nodes) {
          const style = flat(node);
          for (const [key, value] of Object.entries(style)) {
            if (/color/i.test(key)) colors.push([key, value]);
            if (/radius/i.test(key)) radii.push([key, value]);
            if (SPACING.test(key)) spacing.push([key, value]);
          }
          for (const [key, value] of Object.entries(node.props)) {
            if (key !== "style" && /color/i.test(key)) colors.push([key, value]);
          }
        }
        const native = formSheet().props;
        const container_ = native.nativeContainerStyle as
          | { backgroundColor?: string }
          | undefined;
        if (container_?.backgroundColor !== undefined) {
          colors.push(["nativeContainerStyle", container_.backgroundColor]);
        }
        if (native.preferredCornerRadius !== undefined) {
          radii.push(["preferredCornerRadius", native.preferredCornerRadius]);
        }

        expect(colors.length).toBeGreaterThan(0);
        for (const [key, value] of colors) {
          expect([key, themeColors.has(value as string)]).toEqual([key, true]);
        }
        for (const [key, value] of radii) {
          // The theme's corner radius as is: never multiplied.
          expect([key, value]).toEqual([key, 13]);
        }
        for (const [key, value] of spacing) {
          expect([key, (value as number) % 7]).toEqual([key, 0]);
        }
      });
    });
  });
});

// Owner's rule: every Atlas sheet defaults to Cancel / Save at the bottom.
// `onSave` draws them; `footer` still replaces them.
describe("Sheet Cancel / Save", () => {
  it("draws Cancel and Save when given onSave", async () => {
    await renderSheet({ onSave: jest.fn() });
    expect(screen.getByRole("button", { name: "Cancel" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Save" })).toBeTruthy();
  });

  it("draws no buttons without onSave", async () => {
    await renderSheet({ children: <Text>Body</Text> });
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("Save calls onSave, then closes", async () => {
    const onSave = jest.fn();
    const { setOpen } = await renderSheet({ onSave });
    await fireEvent.press(screen.getByRole("button", { name: "Save" }));
    expect(onSave).toHaveBeenCalledTimes(1);
    expect(setOpen).toHaveBeenCalledWith(false);
    expect(onSave.mock.invocationCallOrder[0]).toBeLessThan(
      setOpen.mock.invocationCallOrder[0]
    );
  });

  it("Cancel closes without saving", async () => {
    const onSave = jest.fn();
    const { setOpen } = await renderSheet({ onSave });
    await fireEvent.press(screen.getByRole("button", { name: "Cancel" }));
    expect(onSave).not.toHaveBeenCalled();
    expect(setOpen).toHaveBeenCalledWith(false);
  });

  it("a footer replaces Cancel / Save", async () => {
    await renderSheet({ onSave: jest.fn(), footer: <Text>Custom</Text> });
    expect(screen.getByText("Custom")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Save" })).toBeNull();
  });

  it("Cancel is plain and Save is primary, sharing the row", async () => {
    await renderSheet({ onSave: jest.fn(), testID: "s" });
    const cancel = flat(screen.getByTestId("s-cancel") as never);
    const save = flat(screen.getByTestId("s-save") as never);
    expect(cancel.backgroundColor).toBeUndefined();
    expect(save.backgroundColor).toBe(ATLAS_LIGHT.colors.primary);
    expect(cancel.flex).toBe(1);
    expect(save.flex).toBe(1);
  });

  it("takes its words from AtlasLabelsContext", async () => {
    await render(
      <SafeAreaProvider
        initialMetrics={{
          frame: { x: 0, y: 0, width: 402, height: 874 },
          insets: INSETS,
        }}
      >
        <AtlasLabelsContext.Provider
          value={{ save: "Guardar", cancel: "Cancelar" }}
        >
          <Sheet open setOpen={jest.fn()} onSave={jest.fn()} />
        </AtlasLabelsContext.Provider>
      </SafeAreaProvider>
    );
    expect(screen.getByRole("button", { name: "Guardar" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Cancelar" })).toBeTruthy();
  });
});
