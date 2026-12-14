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
// 1. Import the ThemeContext and a theme. You can make your own or use the provided ATLAS_LIGHT or ATLAS_DARK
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

## Button

Atlas has a single button. Pick its look with `appearance` and its height with `size`:

| `appearance` | Looks like | Use it for |
|---|---|---|
| `primary` (default) | The theme's accent colour with a contrasting label | The main action on a screen or in a sheet |
| `secondary` | Grey control fill, accent-coloured label | Other actions, such as Back or Not now |
| `destructive` | Grey control fill, red label | Actions that delete something |
| `plain` | Accent-coloured label with no fill | Cancel, or a link-like action |

`size="regular"` (default) is 55 pt tall, for page and sheet actions. `size="small"` is 35 pt, for a button next to a title. A disabled button keeps its colours and fades. `loading` shows a spinner in place of the label.

```tsx
<View style={{ flexDirection: "row", gap: 12 }}>
  <Button appearance="secondary" text="Not now" onPress={onSkip} containerStyle={{ flex: 1 }} />
  <Button text="Continue" onPress={onContinue} containerStyle={{ flex: 1 }} />
</View>
```

A button stretches to the width of its column. Give buttons `{ flex: 1 }` in `containerStyle` to share a row.

## Sheet

`Sheet` is the platform's own sheet. On iOS 26 and later it floats with the system's glass background. On iOS 18 to 25 and on Android it is the docked system sheet in your theme's `backgroundPrimary`.

```tsx
import { useEffect, useState } from "react";
import { OptionCardGroup, Sheet } from "atlas-design-system";

function StressSheet({ open, setOpen, level, onSave }: {
  open: boolean;
  setOpen: (open: boolean) => void;
  level: string;
  onSave: (level: string) => void;
}) {
  const [draft, setDraft] = useState(level);
  useEffect(() => {
    if (open) setDraft(level);
  }, [open]);
  return (
    <Sheet
      open={open}
      setOpen={setOpen}
      title="What's your stress level?"
      onSave={() => onSave(draft)}
    >
      <OptionCardGroup
        value={draft}
        onChange={setDraft}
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

With `onSave`, the sheet puts Cancel and Save at the bottom. Save calls `onSave` and closes the sheet. Cancel closes it without saving. To put something else there, pass your own `footer`, which replaces both buttons.

The sheet sizes itself to its content (`detents="fitToContents"`) and scrolls when the content is taller than the screen, with the title and footer kept in view. Swiping down, tapping above the sheet and the Android back button all call `setOpen(false)`. To stop that while the sheet holds unsaved edits, see [Keeping unsaved edits](#keeping-unsaved-edits).

A few things the sheet can't decide for you:

- On iOS 26 the glass follows the app's light or dark appearance. If your app switches themes itself, call `Appearance.setColorScheme` with the theme's mode.
- If the `Sheet` sits inside a `ScrollView`, give that ScrollView `keyboardShouldPersistTaps="handled"`. Without it, the first tap on a button in the sheet while the keyboard is up only closes the keyboard.
- Touching a floating glass sheet on iOS 26 makes the sheet glow slightly. The system draws that effect and offers no way to turn it off.

### Cancel and Save in your language

Atlas writes "Cancel" and "Save" in English. A translated app passes its own words once, at its root:

```tsx
import { AtlasLabelsContext, ThemeContext } from "atlas-design-system";

<ThemeContext.Provider value={theme}>
  <AtlasLabelsContext.Provider value={{ cancel: t("Cancel"), save: t("Save") }}>
    <App />
  </AtlasLabelsContext.Provider>
</ThemeContext.Provider>
```

Every sheet uses these words, including the sheets inside `SelectInput`, `RadioOptionInput`, `CheckboxOptionInput` and `DateTimeInput`.

### Keeping unsaved edits

A sheet that holds typed text can stop the user from closing it by accident:

- `preventDismiss` (`boolean`, default `false`): while `true`, swiping the sheet down or tapping above it does not close the sheet, and `setOpen` is not called.
- `onDismissPrevented` (`() => void`): called when the user tries to close the sheet that way while `preventDismiss` is `true`. Ask the user there whether to discard the edits.

Setting `open` to `false` from your code still closes the sheet while `preventDismiss` is `true`, so your own Cancel, Save and Discard buttons keep working.

```tsx
import { useState } from "react";
import { Alert } from "react-native";
import { Button, Sheet, TextInput } from "atlas-design-system";

function NotesSheet({ open, setOpen, notes, onSave }: {
  open: boolean;
  setOpen: (open: boolean) => void;
  notes: string;
  onSave: (notes: string) => void;
}) {
  const [draft, setDraft] = useState(notes);
  const dirty = draft !== notes;

  const close = () => {
    setDraft(notes);
    setOpen(false);
  };

  return (
    <Sheet
      open={open}
      setOpen={setOpen}
      title="Notes"
      preventDismiss={dirty}
      onDismissPrevented={() =>
        Alert.alert("Discard changes?", "Your edits to the notes will be lost.", [
          { text: "Keep editing", style: "cancel" },
          { text: "Discard", style: "destructive", onPress: close },
        ])
      }
      footer={<Button text="Save" onPress={() => { onSave(draft); setOpen(false); }} />}
    >
      <TextInput label="Notes" value={draft} onChangeText={setDraft} multiline />
    </Sheet>
  );
}
```

The guard works on iOS only. On Android, `react-native-screens` does not support it yet: the back button, a tap on the dimmed area and a swipe down still close the sheet and call `setOpen(false)`, and `onDismissPrevented` is never called. If edits must survive on Android, save the draft when `setOpen(false)` arrives.

## PlainTextInput

`PlainTextInput` is a text field with no border, no background and no visible label, in a slightly larger font (the theme's `h3`). It suits a sheet whose only control is text, such as a rename sheet or a notes sheet, where the sheet's title already says what the field is for.

```tsx
import { useState } from "react";
import { View } from "react-native";
import { Button, PlainTextInput, Sheet } from "atlas-design-system";

function RenameSheet({ open, setOpen, name, takenNames, onRename }: {
  open: boolean;
  setOpen: (open: boolean) => void;
  name: string;
  takenNames: string[];
  onRename: (name: string) => void;
}) {
  const [draft, setDraft] = useState(name);
  const trimmed = draft.trim();
  const taken = trimmed !== name && takenNames.includes(trimmed);

  return (
    <Sheet
      open={open}
      setOpen={setOpen}
      title="Rename workout"
      footer={
        <View style={{ flexDirection: "row" }}>
          <Button appearance="plain" text="Cancel" onPress={() => setOpen(false)} containerStyle={{ flex: 1 }} />
          <Button
            text="Save"
            disabled={!trimmed || taken}
            onPress={() => { onRename(trimmed); setOpen(false); }}
            containerStyle={{ flex: 1 }}
          />
        </View>
      }
    >
      <PlainTextInput
        value={draft}
        onChangeText={setDraft}
        accessibilityLabel="Workout name"
        placeholder={name}
        error={taken ? "You already have a workout with this name." : undefined}
        autoFocus
        selectTextOnFocus
        maxLength={40}
        returnKeyType="done"
      />
    </Sheet>
  );
}
```

The props:

- `value` (`string`) and `onChangeText` (`(text: string) => void`): the field is controlled.
- `accessibilityLabel` (`string`, required): the field has no visible label, so screen readers need this one.
- `placeholder` (`string`): shown in the theme's `foregroundLowContrast` while `value` is empty. Passing the previous name lets the user see what the field held after clearing it.
- `error` (`string`): a message under the text in the same colour and size as the other fields' errors. The typed text keeps its normal colour. Screen readers hear the message as the field's hint, before any `accessibilityHint` you pass.
- `align` (`"center"` or `"left"`, default `"center"`): aligns the text and the error message. Use `"left"` for notes.
- `multiline` (`boolean`, default `false`): a multiline field starts at the same height as a single line and grows with its text.
- `testID` (`string`): set on the inner `TextInput`. The error message gets `` `${testID}-error` ``.
- `containerStyle`: the style of the view that holds the field and its error message.

Every other React Native `TextInput` prop (`maxLength`, `autoFocus`, `selectTextOnFocus`, `returnKeyType`, `keyboardType`, `onSubmitEditing`, `onBlur` and so on) goes to the inner `TextInput`. The field sets `style`, `placeholderTextColor`, `selectionColor` and `cursorColor` from the theme itself, so it doesn't accept them; `textAlign` comes from `align`. The field has no side padding, because the sheet's own padding frames it.

## Running the example app
The example app is provided as a way to test and develop the design system. It also serves as a gallery showcasing all the components and features.

To run the example app, use Node 22 or later (`nvm use` picks up `.nvmrc`), then execute:

```bash
cd example && yarn && yarn ios
```