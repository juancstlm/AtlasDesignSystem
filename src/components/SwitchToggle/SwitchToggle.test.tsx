import { describe, expect, it } from "@jest/globals";
import { Platform } from "react-native";
import { render } from "@testing-library/react-native";

import { ThemeContext } from "../../context";
import { ATLAS_LIGHT } from "../../themes";
import { AtlasTheme } from "../../types";

import SwitchToggle from "./SwitchToggle";

const PINK = "#F472B6";
const CUSTOM_THEME: AtlasTheme = {
  ...ATLAS_LIGHT,
  colors: { ...ATLAS_LIGHT.colors, primary: PINK },
};

const NATIVE_SWITCH = { ios: "RCTSwitch", android: "AndroidSwitch" };

// Renders the toggle and returns the props React Native's Switch hands to its
// native component, i.e. what the platform actually receives. (getByRole can't
// be used: the switch sits inside an accessible TouchableOpacity.)
const renderSwitch = async (value: boolean, theme?: AtlasTheme) => {
  const element = <SwitchToggle label="Notifications" value={value} />;
  const { container, unmount } = await render(
    theme ? (
      <ThemeContext.Provider value={theme}>{element}</ThemeContext.Provider>
    ) : (
      element
    )
  );
  const switches = container.queryAll(
    (node) => node.props.accessibilityRole === "switch"
  );
  expect(switches).toHaveLength(1);
  expect(switches[0].type).toBe(
    NATIVE_SWITCH[Platform.OS as keyof typeof NATIVE_SWITCH]
  );
  const props = switches[0].props;
  await unmount();
  return props;
};

const onPlatform = async (os: "ios" | "android", run: () => Promise<void>) => {
  const original = Object.getOwnPropertyDescriptor(Platform, "OS");
  Object.defineProperty(Platform, "OS", { configurable: true, value: os });
  try {
    await run();
  } finally {
    if (original) Object.defineProperty(Platform, "OS", original);
  }
};

describe("SwitchToggle", () => {
  describe("iOS", () => {
    it("draws the ON track in the default theme's primary colour", async () => {
      await onPlatform("ios", async () => {
        const props = await renderSwitch(true);
        expect(props.onTintColor).toBe(ATLAS_LIGHT.colors.primary);
      });
    });

    it("takes the ON track colour from the provided theme", async () => {
      await onPlatform("ios", async () => {
        const props = await renderSwitch(true, CUSTOM_THEME);
        expect(props.onTintColor).toBe(PINK);
      });
    });

    it("leaves the OFF track and the thumb at the platform defaults", async () => {
      await onPlatform("ios", async () => {
        for (const value of [true, false]) {
          const props = await renderSwitch(value, CUSTOM_THEME);
          expect(props.tintColor).toBeUndefined();
          expect(props.thumbTintColor).toBeUndefined();
        }
      });
    });
  });

  describe("Android", () => {
    it("draws the ON track and thumb in the theme's primary colour", async () => {
      await onPlatform("android", async () => {
        const props = await renderSwitch(true, CUSTOM_THEME);
        expect(props.trackColorForTrue).toBe(PINK);
        expect(props.trackTintColor).toBe(PINK);
        expect(props.thumbTintColor).toBe(PINK);
      });
    });

    it("leaves the OFF track and thumb at the platform defaults", async () => {
      await onPlatform("android", async () => {
        const props = await renderSwitch(false, CUSTOM_THEME);
        expect(props.trackColorForFalse).toBeUndefined();
        expect(props.trackTintColor).toBeUndefined();
        expect(props.thumbTintColor).toBeUndefined();
      });
    });
  });
});
