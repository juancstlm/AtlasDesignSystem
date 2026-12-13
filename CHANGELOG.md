# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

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
