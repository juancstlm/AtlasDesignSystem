# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Breaking

- `SelectInput`, `RadioOptionInput` and `CheckboxOptionInput` no longer save when the user taps an option. A tap selects the option, and `onChange` is called when the user taps Save. Cancel, swiping the sheet down and tapping above it close the sheet and drop the pick. The sheet opens on the saved option again next time.
- `DateTimeInput`'s sheet on iOS has a Cancel button next to Save. Cancel closes the sheet without calling `onSave`. `onChange` is still called while the wheels turn.
- In a custom `renderOption`, `option.selected` is the option the user has picked so far, and calling `onPress(option)` picks it. Save still has to be tapped.
- `PillButton` is gone. `Button` now has the sizes and looks PillButton had. To move over, rename the component and its appearances:

  | PillButton | Button |
  |---|---|
  | `<PillButton …>` | `<Button …>` |
  | `appearance="filled"` (the default) | `appearance="primary"` (the default) |
  | `appearance="quiet"` | `appearance="secondary"` |
  | `appearance="plain"` | `appearance="plain"` |
  | `PillButtonAppearance`, `PillButtonSize`, `PillButtonProps` | `ButtonAppearance`, `ButtonSize`, `ButtonProps` |

  `size`, `loading`, `disabled`, `containerStyle`, `testID` and `accessibilityLabel` work the same way.
- `useButtonStyles` takes `(appearance, size, disabled)` and returns `containerStyle`, `pressedStyle`, `labelStyle` and `labelColor`. The old `themeOverride` argument is gone.

### Added

- `Sheet` takes `onSave`. With it, the sheet puts Cancel and Save at the bottom. Save calls `onSave`, then closes the sheet. Cancel closes it without saving. A `footer` replaces both buttons.
- `AtlasLabelsContext` sets the words on those buttons. They are "Cancel" and "Save" in English unless your app provides its own, once, at its root.
- Options for `SelectInput`, `RadioOptionInput` and `CheckboxOptionInput` take an optional `description`, which shows under the label, and `disabled`, which fades the option and makes it unselectable.
- `SelectInput`, `RadioOptionInput` and `CheckboxOptionInput` take a `testID`. It goes on the sheet, and each option card gets `${testID}-options-${index}`.
- `Button` takes `size="small"` for a 35 pt button that sits next to a title, and `appearance="plain"` for a text-only button in the accent colour.
- `Button` has the button accessibility role, reports when it is disabled or busy, and accepts an `accessibilityLabel`.
- `RadioOptionItem` and `CheckboxOptionItem` show `option.description` as the subtitle, take `option.disabled`, and accept `testID` and `containerStyle`. `renderItem` still draws custom content, now inside the bordered option.
- `OptionCard` takes `children`, drawn in place of the label and description.

### Changed

- The sheets of `SelectInput`, `RadioOptionInput` and `CheckboxOptionInput` list their options as option cards, the same ones `OptionCardGroup` draws. `SelectInput` and `RadioOptionInput` use radio cards, and `CheckboxOptionInput` uses checkbox cards. Before, each of the three drew its own kind of row.
- `Button` looks different in every app that uses it:
  - It is 55 pt tall instead of about 42.
  - `secondary` is a grey control fill with an accent-coloured label. Before, it was a mid-grey fill with a white label, which was hard to read in dark themes.
  - `destructive` is the same grey fill with a red label. Before, it was filled red.
  - A disabled button keeps its colours and fades to 40 % opacity. Before, every disabled button turned pale blue, the same as a disabled primary.
  - A pressed button dims at once instead of fading.
- The Save buttons in the `CheckboxOptionInput` and `DateTimeInput` sheets are primary `Button`s, so they take the theme's accent colour instead of black or white.
- `ATLAS_LIGHT`'s page is white and its cards are grey, a step darker than the page, with controls one step darker again. Before, cards were white on a grey page. The new values are `backgroundPrimary` `#FFFFFF`, `backgroundOnPrimary` `#F2F2F7` and `backgroundControl` `#DEDEE3`. `secondaryWarning` is a little darker (`#9E5E00`), so warning text still reaches 4.5:1 on the grey cards. Text fields, switch rows, segment tracks and other card-coloured parts turn grey on the white page. `ATLAS_DARK` is unchanged.
- A disabled `OptionCard` keeps its colours and the whole option fades, the same as a disabled `Button`. Before, only its ring or box changed, to the card colour, which made it almost invisible on a light page. The option cards in the picker sheets, `RadioOptionItem` and `CheckboxOptionItem` all draw a disabled option this way.
- `OptionCard` animates between its states with the same 150 ms timing as the text field's border and the chevron (`DEFAULT_TIMING_CONFIG`). When an option is selected, its border, title and ring fade to the accent colours and the dot grows in. When a checkbox is checked, the box fills and the check grows in. A disabled option fades. On first render the option shows its state without animating, and nothing animates when Reduce Motion is on. The dot and check are now always rendered, hidden at scale 0 until the option is selected, so a test that looked for them to be missing must check their scale instead.
- `RadioOptionItem` and `CheckboxOptionItem` look like the options in the picker sheets: a grey border that takes the accent colour when selected, the title with a subtitle under it, and the ring or checkbox on the right. They used to be plain rows with the indicator on the left. Their props have the same names. Leave space between items in a list (`OptionCardGroup` uses `baseSize` × 2).

### Deprecated

- `RadioOptionItem` and `CheckboxOptionItem` will be removed in 4.1. They now draw the same option as `OptionCard`, so use `OptionCard` directly:

  ```tsx
  // before
  <RadioOptionItem
    option={{ label: "Strength", value: "strength", selected, description: "Heavy sets" }}
    onPress={setGoal}
  />
  // after
  <OptionCard
    label="Strength"
    description="Heavy sets"
    selected={selected}
    onPress={() => setGoal("strength")}
  />
  ```

  For a checkbox, add `variant="checkbox"`. Content you drew with `renderItem` goes inside `<OptionCard>…</OptionCard>` as children. For a list of options, use `OptionCardGroup`, which also keeps track of which ones are selected.

## [4.0.0-beta.3] - 2026-12-13

This is a beta. Install it with `npm install atlas-design-system@beta`; `latest` stays on 3.5.0 until 4.0.0 is out.

### Added

- `ATLAS_DARK`, a dark theme: a black page, dark grey cards, lighter grey controls and a blue accent.
- `ATLAS_TYPOGRAPHY`, the type scale both themes share, for a custom theme that wants the same text sizes.
- `FontWeights` accepts `"600"` (semibold).

### Changed

- `ATLAS_LIGHT` has a new look to match `ATLAS_DARK`. Apps that use it will look different:
  - The page is light grey (`#F2F2F7`), cards are white and controls are grey.
  - The accent is blue (`#0071E3`) instead of green. Green and red now mean only success and errors.
  - Corners are 16 pt instead of 10.
  - Text uses the system font with sizes close to iOS's text styles: large titles are 34 pt, body labels 15 pt semibold, and small text 13 pt regular instead of 12 pt at weight 200.
  - Secondary text is darker (`#6C6C70`), so it passes the 4.5:1 contrast level on the page and on cards.

## [4.0.0-beta.2] - 2026-12-13

This is a beta. Install it with `npm install atlas-design-system@beta`; `latest` stays on 3.5.0 until 4.0.0 is out.

### Breaking

- Themes need a new colour, `backgroundControl`, the fill under the selected option of a `SegmentedControl`. Make it one step further from the page colour than `backgroundOnPrimary`, so it shows on the track. `ATLAS_LIGHT` uses `#CCCCCC`. A theme without `backgroundControl` no longer type-checks.
- `SegmentedControl` takes the selected value in `value` instead of a `selected` flag on each option, and `onChange` gets the value instead of the whole option. `label` is optional now, and `silenceWarning` is gone:

  ```tsx
  // 3.x
  <SegmentedControl
    label="Unit"
    options={[
      { label: "kg", value: "kg", selected: unit === "kg" },
      { label: "lb", value: "lb", selected: unit === "lb" },
    ]}
    onChange={(option) => setUnit(option.value)}
  />

  // 4.0
  <SegmentedControl
    label="Unit"
    options={[
      { label: "kg", value: "kg" },
      { label: "lb", value: "lb" },
    ]}
    value={unit}
    onChange={setUnit}
  />
  ```

  You use `FormSegmentedControl` the same way as before. Only its props type changed.

### Changed

- `SegmentedControl` looks different. The track is `backgroundOnPrimary`, the selected option sits on `backgroundControl` with its label in the theme's p1 weight, and the other labels are low contrast. The control no longer uses `primary`. When the choice changes, the fill slides across to the new option.

### Added

- New `SegmentedControl` props:
  - `size`: `large` (the default, `baseSize` × 9 tall) or `small` (`baseSize` × 7, for a switch beside a title).
  - `width`: `fill` (the default, the options share the width) or `fit` (the control is as wide as its labels).
  - `surface="card"` puts the track on `backgroundPrimary`, for a control on a `backgroundOnPrimary` card.
  - `fitLabels` shrinks a label that doesn't fit its option instead of cutting it off.
  - `accessibilityLabel`, `onLayout`, and a `testID` and `accessibilityHint` on each option.
- Screen readers announce the control as a tab list, and each option as a tab with its selected state.

## [4.0.0-beta.1] - 2026-12-13

This is a beta. Install it with `npm install atlas-design-system@beta`; `latest` stays on 3.5.0 until 4.0.0 is out.

### Added

- `Sheet` can now stay open while it holds unsaved edits. Pass `preventDismiss={true}` (the default is `false`) and a swipe down or a tap above the sheet no longer closes the sheet, and `setOpen` is not called. The sheet calls the new `onDismissPrevented` callback instead, where your app can ask whether to discard the edits:

  ```tsx
  <Sheet
    open={open}
    setOpen={setOpen}
    preventDismiss={dirty}
    onDismissPrevented={() =>
      Alert.alert("Discard changes?", undefined, [
        { text: "Keep editing", style: "cancel" },
        { text: "Discard", style: "destructive", onPress: () => setOpen(false) },
      ])
    }
  >
    <TextInput label="Notes" value={draft} onChangeText={setDraft} multiline />
  </Sheet>
  ```

  Setting `open` to `false` from your code still closes the sheet while `preventDismiss` is `true`. Both props are optional, so existing sheets behave as before.
- `preventDismiss` works on iOS only. On Android, `react-native-screens` 4.30 does not support it: the back button, a tap on the dimmed area and a swipe down still close the sheet and call `setOpen(false)`, and `onDismissPrevented` is never called.
- `PlainTextInput` is a new text field for a sheet whose only control is text, such as a rename sheet or a notes sheet. The field has no border, no background and no visible label, and its text uses the theme's `h3` style. Pass the previous value as `placeholder` and the field shows it dimmed once the user clears the text. Pass `error` and a message appears under the text in the error colour the other fields use, while the typed text keeps its normal colour; screen readers hear the message as the field's hint. `accessibilityLabel` is required, because nothing on screen labels the field. `align` (`"center"` by default, or `"left"`) aligns the text and the message, and `multiline` lets the field grow with its text. Every other React Native `TextInput` prop, such as `maxLength`, `autoFocus` or `selectTextOnFocus`, goes to the inner `TextInput`:

  ```tsx
  <PlainTextInput
    value={draft}
    onChangeText={setDraft}
    accessibilityLabel="Workout name"
    placeholder={name}
    error={taken ? "You already have a workout with this name." : undefined}
    autoFocus
    selectTextOnFocus
  />
  ```

## [4.0.0-beta.0] - 2026-12-13

This is a beta. Install it with `npm install atlas-design-system@beta`; `latest` stays on 3.5.0 until 4.0.0 is out.

### Breaking

- `Sheet` is now the platform's own sheet, built on `FormSheet` from `react-native-screens`. On iOS 26 and later it floats a little above the screen edges with the system's glass background. On iOS 18 to 25 it is the docked system sheet, and on Android the Material bottom sheet, both filled with the theme's `backgroundPrimary`. Swipe down, a tap above the sheet and the Android back button all call `setOpen(false)`.
- New required peer dependency: `react-native-screens` `~4.30.1`. Expo Router apps already have it. The sheet uses the library's experimental API, so Atlas pins a narrow range.
- iOS 18 is the oldest iOS that 4.x supports.
- `Sheet` props:
  - `header` is renamed `title`. The title is centred, with no divider under it. The new `subtitle` adds a quieter line below the title.
  - `transparent` and `footerPadding` are removed. The footer now sits under the content and stays in view when the content scrolls, so it no longer needs padding reserved for it.
  - `setOpen` takes `(open: boolean) => void`. A `useState` setter still fits.
  - New: `detents` (`"fitToContents"` by default, or fractions of the screen such as `[0.5]`) and `testID`.
- `SheetHeader` draws the centred title and subtitle block that `Sheet` uses, without the divider.
- The sheet's padding grows from `baseSize` × 4 to `baseSize` × 5.

### Added

- `PillButton`: a rounded button in three styles (`filled`, `quiet`, `plain`) and two sizes (`regular`, `small`), with `disabled` and `loading`. `quiet` is outlined in the theme's grey `border` colour. A disabled button keeps its style and fades. Put two of them in a sheet's `footer` for a Cancel and Save row.
- `OptionCard` and `OptionCardGroup`: choices drawn as bordered cards with a radio or a checkbox on the right and an optional description line.
- All three take every colour from the theme and every size from `baseSize`, and use the theme's `borderRadius` for their corners as `Button` and `TextInput` do, so they follow a custom theme without extra props.

### Changed

- The Save buttons in `CheckboxOptionInput` and `DateTimeInput` are now a filled `PillButton`.
- `SelectInput`, `RadioOptionInput`, `CheckboxOptionInput` and `DateTimeInput` open the new sheet. Their props are unchanged.
- On Android, `DateTimeInput` opens the system date or time dialog straight from the field, with no sheet. The dialog's OK saves the date (calling `onChange` and `onSave`) and its Cancel leaves the value alone. Android has no combined picker, so `mode="datetime"` opens the date dialog and `mode="countdown"` opens the time dialog.

### Things to know when you upgrade

- On iOS 26 the sheet's glass follows the app's light or dark appearance, not the Atlas theme. If your app has its own theme switch, call `Appearance.setColorScheme("dark" | "light")` when the theme changes.
- A `Sheet` rendered inside a `ScrollView` takes its touches through that ScrollView. Give the ScrollView `keyboardShouldPersistTaps="handled"`, or the first tap on a sheet button while the keyboard is up only closes the keyboard.
- On iOS 26, touching a floating glass sheet makes the whole sheet glow a little and grow by about 2 pt. The system does this and there is no setting to turn the effect off.
- On Android the sheet moves up for the keyboard after the keyboard has finished opening, so the sheet lags behind the keyboard briefly.

## [3.5.0] - 2026-12-13

### Added

- `TextInput` takes an `onFieldFocus` callback, called when the field gets the focus. Passing `onFocus` still works, but it replaces the field's own focus handler, so the field never draws its focus border. With `onFieldFocus` you get the callback and the border.

## [3.4.1] - 2026-12-12

### Fixed

- `TextInput`, `SelectInput` and `DateTimeInput` now grow with the phone's text size. React Native draws the label and the value bigger when the user picks larger text (Android's font size, iOS's Dynamic Type), but the field kept its 50 pt box and its fixed offsets, so from about 1.5× the raised label ran into the top of the value. Above 1× the box now grows by both lines, the raised label keeps its place at the top, the value moves down to sit right under it, and an empty field's label stays centred. A multiline `TextInput` grows in proportion. The field follows a change of text size while the app is open. At the default text size or smaller nothing changes.

## [3.4.0] - 2026-12-08

### Added

- `TextInput` has a new `focusBorderColor` prop that sets the border's colour while the field has the focus. Without it the border uses the theme's `border` colour, as before. A field with an `error` still shows the error's border.

## [3.3.1] - 2026-12-07

### Fixed

- `TextInput` now moves its label when your code changes `value` while the field has the focus, as a custom keypad does. Before, a focused field moved its label only for text typed on the system keyboard. If the field had been left empty, the label stayed down and sat on top of the new text. Clearing a focused field from code now drops the label straight away, the way backspacing on the system keyboard always has.

## [3.3.0] - 2026-12-06

### Changed

- `SwitchToggle` draws its ON track in your theme's `colors.primary`. It used to take the platform accent, which is system green on iOS. On Android the thumb is `colors.primary` too while the switch is on. The OFF track, the OFF thumb and the iOS thumb keep the platform defaults. A theme whose primary isn't green gets switches in a new colour, and your code doesn't need to change.

## [3.2.0] - 2026-11-29

### Fixed

- The type declarations now work with React Native 0.87 and later (Expo SDK 58). React Native 0.87 replaced its TypeScript types, and the 3.1.0 declarations referenced two names it removed: `ReturnKeyType` and `StyleSheet.NamedStyles`. With `skipLibCheck` on (Expo's default), those types quietly became `any`. With it off, they failed to compile. 3.2.0 uses names that exist in both the old and the new types, so projects on React Native 0.83 to 0.86 see no change.
- `TitleBar` now updates its title spacing when `canGoBack` or `type` changes. It used to keep the spacing from its first render, so a header that first rendered with `canGoBack={false}` drew the back chevron over the title once `canGoBack` became `true`. Expo Router 58 makes this easy to hit, because `navigation.canGoBack()` can return a stale `false` while a header renders. In a stack header, pass `canGoBack={!!back}` from the header props instead.
- Components no longer pass dependency arrays to `useAnimatedStyle`. Reanimated ignores them on native, and from 4.7 it logs a development warning about them ("Dependencies should only be used on the web").

### Changed

- `Search`'s `returnKeyType` prop now accepts any `ReturnKeyTypeOptions` value. It used to accept only `done`, `go`, `next`, `search` and `send`, and those five still type-check.
- Checked against React Native 0.88.1, React 19.3, Reanimated 4.7.1 and react-native-worklets 0.13.0, the Expo SDK 58 versions. Peer dependency ranges are unchanged.
- Working on this repo now needs Node 22 (`.nvmrc`), because React Native 0.88 won't install on Node 20. The published package's `engines` field still says Node 20.19.4 or later.

## [3.1.0] - 2026-11-25

### Added

- `TitleBar` takes `backButtonLabel` (default `"Back"`) and `backButtonTestID`. The icon-only back button now has `accessibilityRole="button"` and a VoiceOver label.

### Fixed

- `Sheet` no longer closes itself when it is opened again while its fade-out is still running (for example, opened within ~200 ms of mounting or closing). Only a fade-out that runs to its end calls `setOpen(false)`.
- `BottomSheet` had the same race: reopening during its slide-out hid the sheet while `open` stayed `true`. Only a slide-out that runs to its end hides it now.

## [3.0.0] - 2026-09-02

### Breaking

- **The New Architecture is now required.** Minimum React Native is 0.83 and minimum React is 19.1. The legacy architecture was removed in React Native 0.85 and Reanimated 4 does not support it, so the previous `react-native: ">=0.72.0"` peer range was no longer accurate.
- **Reanimated 4 is now required** (`react-native-reanimated: ">=4.0.0"`), and **`react-native-worklets` is a new required peer dependency**. Consumers must switch `babel.config.js` from `react-native-reanimated/plugin` to `react-native-worklets/plugin`; `babel-preset-expo` handles this on Expo SDK ≥ 55.
- **`react-native-vector-icons` is replaced by `@react-native-vector-icons/ionicons`** (the scoped per-family packages introduced in v12). This peer dependency is now **required** rather than optional — `Chevron`, `TitleBar`, `DateTimeInput`, and `NavigationListRow` import it unconditionally.
- **`NavigationListRowProps["iconRightName"]` narrowed from `string` to `IoniconsIconName`**, the icon package's literal-union type. The type is re-exported from the package root. Names outside the Ionicons set no longer typecheck.
- `@react-native-community/datetimepicker` peer floor raised to `>=9.0.0` for New Architecture support.
- `react-native-safe-area-context` peer floor raised to `>=5.6.0`.
- Package no longer ships `.js.map` / `.d.ts.map` files. They previously pointed at `src/`, which is excluded from the published tarball, so they were always broken.

### Changed

- `TitleBar` now uses `SafeAreaView` from `react-native-safe-area-context` (with `edges={["top"]}`) instead of the deprecated `SafeAreaView` from `react-native`. **This changes Android behavior:** React Native's `SafeAreaView` was iOS-only and a no-op on Android, so `TitleBar` now correctly insets below the Android status bar — which is what edge-to-edge (mandatory from Expo SDK 55) requires. It also means `TitleBar` now needs a `SafeAreaProvider` ancestor, as `Sheet` and `BottomSheet` already did.
- `Sheet` and `BottomSheet` use `scheduleOnRN` from `react-native-worklets` in place of the deprecated `runOnJS`.
- `pointerEvents` moved from a prop to a style in `TextInput`, `SelectInput`, and `DateTimeInput`, following the React Native deprecation.
- `TextInput`'s `onBlur` now sources its text from the controlled `value` prop. React Native 0.86 retyped the blur event to `BlurEvent`, which no longer carries `text`. The public `onBlur?: (text: string) => void` signature is unchanged.
- TypeScript build now uses `moduleResolution: "bundler"` and `jsx: "react-jsx"`, required to read the `exports`-map types shipped by React Native 0.86, Reanimated 4, and the scoped icon packages.

### Fixed

- `Sheet` and `BottomSheet` now pass `onRequestClose` to their `Modal`, restoring Android hardware-back dismissal.

## [2.1.0] - 2026-02-26

### Added

- Button component with primary, secondary, and destructive variants
- Text component with typography variants and contrast levels
- TextInput with animated floating label and error handling
- SwitchToggle component
- SelectInput with bottom sheet picker
- DateTimeInput component
- SegmentedControl component
- Search input component
- Sheet and BottomSheet modal components
- TitleBar navigation component
- NavigationListRow component
- RadioOptionInput and RadioOptionItem components
- CheckboxOptionInput and CheckboxOptionItem components
- Chevron and DragHandle utility components
- MenuItemDescription component
- FieldError component
- Form components (Form, FormTextInput, FormSwitchToggle, FormSelectInput, FormSegmentedControl, FormDateTimeInput) with `informed` integration
- ThemeContext and useTheme/useThemedStyle hooks
- ATLAS_LIGHT default theme
- Animated border and font-size interpolation hooks
