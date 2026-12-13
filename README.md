# Atlas Design System
A themable design system library with core components used in a React Native App.
Designed for Atlas Workout app and EzBudget budget app.

<img width=300 alt="screenshot" src="https://github.com/juancstlm/AtlasDesignSystem/blob/master/example/assets/images/iPhone-example.png?raw=true"></img>

## Installation

> **Atlas Design System 4.x requires the React Native New Architecture and iOS 18 or later.**
> React Native ≥ 0.83 (Expo SDK ≥ 55) and Reanimated ≥ 4 only. 4.0 is in beta
> (`atlas-design-system@beta`); see the CHANGELOG for what changed from 3.x.
> For older projects, stay on `atlas-design-system@2.x`.

Atlas Design System relies on a few peer dependencies that need to be present in your project. Install everything at once with **npm**:

```bash
npm install atlas-design-system @react-native-vector-icons/ionicons @react-native-community/datetimepicker informed moment react-native-reanimated react-native-worklets react-native-safe-area-context react-native-screens@~4.30.1
```

—or with **Yarn**:

```bash
yarn add atlas-design-system @react-native-vector-icons/ionicons @react-native-community/datetimepicker informed moment react-native-reanimated react-native-worklets react-native-safe-area-context react-native-screens@~4.30.1
```

After the packages are installed, make sure to install the iOS pods:

```bash
npx pod-install ios
```

Using **Expo**? You can rely on `expo install` to ensure the correct versions:

```bash
npx expo install atlas-design-system @react-native-vector-icons/ionicons @react-native-community/datetimepicker react-native-reanimated react-native-worklets react-native-safe-area-context react-native-screens
```

> **Note**
> • Requires the **New Architecture** — React Native ≥ 0.83 and React ≥ 19.1. The legacy architecture was removed in React Native 0.85, and Reanimated 4 does not support it.
> • Reanimated 4 moved worklets into a separate package. Your `babel.config.js` must use `react-native-worklets/plugin` (**not** the old `react-native-reanimated/plugin`). On Expo SDK ≥ 55, `babel-preset-expo` wires this up for you.
> • Wrap your app in `SafeAreaProvider` from `react-native-safe-area-context` — `TitleBar`, `Sheet`, and `BottomSheet` read safe-area insets.
> • `react-native-screens` draws `Sheet` (and the inputs that open one). Expo Router apps already have it; keep it on `~4.30.1`, because `Sheet` uses its experimental API.
> • Some peer dependencies (`@react-native-community/datetimepicker`, `informed`, `moment`) are optional — only install them if you use the components that need them. `@react-native-vector-icons/ionicons` is **required**; several components import it directly.
> • Follow the React-Native-Reanimated [installation guide](https://docs.swmansion.com/react-native-reanimated/docs/fundamentals/installation/).
> • After installing, run `npx pod-install` to link native iOS dependencies.

## Usage

```tsx
// 1. Import the ThemeContext and a theme. You can make your own or use the provided light theme ATLAS_LIGHT
import { ThemeContext, ATLAS_LIGHT } from "atlas-design-system";

export default function MyThemedApp() {
  return (
    // 2. Wrap your app with the ThemeContext.Provider and provide your theme
    <ThemeContext.Provider value={ATLAS_LIGHT}>
      <MyApp />
    </ThemeContext.Provider>
  );
}
```

```tsx
import { Text } from "atlas-design-system";
import { View } from "react-native";

// 3. Use the components
export default function MyApp() {
  return (
    <View>
      <Text category="h1">Welcome to My App</Text>
    </View>
  );
}
```

## Sheet

`Sheet` is the platform's own sheet. On iOS 26 and later it floats with the system's glass background. On iOS 18 to 25 and on Android it is the docked system sheet in your theme's `backgroundPrimary`.

```tsx
import { useState } from "react";
import { View } from "react-native";
import { OptionCardGroup, PillButton, Sheet } from "atlas-design-system";

function StressSheet({ open, setOpen }: { open: boolean; setOpen: (open: boolean) => void }) {
  const [level, setLevel] = useState("low");
  return (
    <Sheet
      open={open}
      setOpen={setOpen}
      title="What's your stress level?"
      footer={
        <View style={{ flexDirection: "row" }}>
          <PillButton appearance="plain" text="Cancel" onPress={() => setOpen(false)} containerStyle={{ flex: 1 }} />
          <PillButton text="Save" onPress={() => setOpen(false)} containerStyle={{ flex: 1 }} />
        </View>
      }
    >
      <OptionCardGroup
        value={level}
        onChange={setLevel}
        options={[
          { value: "low", label: "Low" },
          { value: "moderate", label: "Moderate" },
          { value: "high", label: "High" },
        ]}
      />
    </Sheet>
  );
}
```

The sheet sizes itself to its content (`detents="fitToContents"`) and scrolls when the content is taller than the screen, with the title and footer kept in view. Swiping down, tapping above the sheet and the Android back button all call `setOpen(false)`.

A few things the sheet can't decide for you:

- On iOS 26 the glass follows the app's light or dark appearance. If your app switches themes itself, call `Appearance.setColorScheme` with the theme's mode.
- If the `Sheet` sits inside a `ScrollView`, give that ScrollView `keyboardShouldPersistTaps="handled"`. Without it, the first tap on a button in the sheet while the keyboard is up only closes the keyboard.
- Touching a floating glass sheet on iOS 26 makes the sheet glow slightly. The system draws that effect and offers no way to turn it off.

## Running the example app
The example app is provided as a way to test and develop the design system. It also serves as a gallery showcasing all the components and features.

To run the example app, use Node 22 or later (`nvm use` picks up `.nvmrc`), then execute:

```bash
cd example && yarn && yarn ios
```