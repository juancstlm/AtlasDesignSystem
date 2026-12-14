# Atlas 4.0.0-beta: Sheet on the native FormSheet, PillButton, OptionCard

Repo `~/workspace/AtlasDesignSystem` (juancstlm/AtlasDesignSystem, `master` at `b1e9c4f` = v3.5.0, 13 commits / 4 tags ahead of origin, unpushed). Consumer: OneRM (`atlas-design-system ^3.3.0` + `patches/atlas-design-system+3.3.0.patch`). ezBudget is on 2.x and out of scope.

Spikes (unmerged, evidence only): `spike/sheet-glass` f6dab23 (shared content), `spike/sheet-001-native` 580f6dd (**winner**), `spike/sheet-002-js-glass` 82e277f (loser). Worktrees `../AtlasDesignSystem-spike-sheet{,-001,-002}`.

Rev. 1 (2026-12-13): written from grill round 1. Task 0 (approve the final mock) is the stop before code.
Rev. 2 (2026-12-13): owner approved `final-mock.html` with no changes. Task 0 closed; executing from Task 1.
Rev. 3 (2026-12-13): wave 1 merged (Sheet 55d15a4, parts 9db1f20) + 90fffa9 (Jest mock renders children like the real FormSheet; Checkbox/DateTime Save on PillButton); 137 tests. iOS 18 runtime: Xcode 27.1 offers no iOS 18.x download (18.6/18.5/18.4 refused, arm64 and universal), so the iOS 18–25 path is covered by unit tests (container props per iOS version) and a forced-path capture on iOS 27; a real iOS 18 check needs the owner's runtime .dmg or device. Example app + captures delegated to branch `feat/sheet-v4-example`.
Rev. 4 (2026-12-13): owner, after seeing the simulator run: the unselected OptionCard border was too dark on black. D12 added.
Rev. 5 (2026-12-13): example branch merged (609bdfb: gallery pages, Personal details screen, example ThemeProvider calls Appearance.setColorScheme, 62 captures on iOS 27.0 + Android 36 after D12). All sheet behaviour checks pass on both platforms. Bug found while verifying, fixed beyond the agreed scope (5e85b61, own CHANGELOG line): Android DateTimeInput's spinner is a system dialog that opened under the FormSheet scrim; Android now opens `DateTimePickerAndroid` from the field and skips the sheet. 143 tests. Open before the version bump: PillButton disabled/quiet legibility (owner question), ~20 pt extra under the iOS 26 footer vs the reference (owner question), one unreproduced Android run with the sheet drawn at the top.

### Humanizer log (CHANGELOG 4.0.0-beta.0 + README Sheet section)
- Opening fragment "A beta." → "This is a beta." (dramatic fragment).
- "the range is kept narrow on purpose" → "Atlas pins a narrow range" (passive, hidden actor).
- Checked: no em dashes added, no inline bold-header lists, no vendor-free requirement applies (a dependency name is install information), every list item names its subject instead of ending on "it".

## Decisions

| # | Decision | Source |
|---|---|---|
| D1 | iOS: the Sheet is built on `FormSheet` from `react-native-screens/experimental` (spike 001). iOS 26+ gets the system Liquid Glass sheet (inset 8 pt, concentric corners) | owner, spike verdict |
| D2 | Android: the same FormSheet = Material bottom sheet ("A"), Atlas `backgroundPrimary` passed in | owner |
| D3 | Ships as **4.0.0-beta.0** (npm dist-tag `beta`): `Sheet` rebuilt in place; built-in inputs get it for free; `react-native-screens` becomes a required peer, pinned `~4.30.1`; `BottomSheet` unchanged | owner 1=A + note |
| D4 | Minimum iOS **18** for 4.x (README + CHANGELOG). iOS 18–25: same native sheet, opaque `backgroundPrimary` (docked system sheet). Reading of "drop to ios 18 support": the library supports iOS 18+, and OneRM's deployment target moves 16.4 → 18 in its own change (Phase 2), which drops iOS 16/17 users there | owner 2=A + note |
| D5 | New `PillButton` only (appearance `filled` · `quiet` · `plain`; size `regular` · `small`; `disabled`, `loading`). No `SheetActions`: a screen puts two PillButtons in `footer` | owner 3=A |
| D6 | **Theme tokens only.** Every colour is an existing `AtlasTheme.colors` token; every size is `size.baseSize` × n; every radius is `borderRadius` × n; widths from `borderWidth`. No hex/rgba literals, no new tokens. Applies to PillButton, OptionCard and Sheet alike (the owner said it for 3; it is applied to the sibling parts too). Mapping: `final-mock.html` table | owner note on 3 |
| D7 | New `OptionCard` + `OptionCardGroup` (radio or checkbox, optional description). `RadioOptionInput` / `CheckboxOptionInput` / `SelectInput` keep their rows and single-tap behaviour, inside the new sheet | owner 4=A |
| D8 | Library first (built, tested on iOS 27, iOS 18 and Android in the example app, merged, tagged, not pushed). OneRM moves in a separate change after the beta is published | owner 5=A |
| D9 | Tap glow on the floating glass sheet (react-native-screens #4605) accepted; documented in README | decided (no off switch exists) |
| D10 | Glass light/dark follows the app's `Appearance` colour scheme; Atlas does not call `Appearance.setColorScheme`. README tells apps with their own theme toggle to set it (OneRM already does in `app/_layout.tsx:119`) | decided |
| D11 | The spike-001 workarounds live inside `Sheet`: content mounted only while presented; JS max height from the window; Android keyboard padding; `keyboardShouldPersistTaps="handled"` on the sheet's own ScrollView. A sheet rendered inside a consumer ScrollView needs `keyboardShouldPersistTaps="handled"` there too: README | decided |
| D12 | Unselected `OptionCard` border uses the grey `border` token (was `backgroundOnPrimary`, which disappeared on black). Selected stays `primary`; the disabled indicator keeps `backgroundOnPrimary` | owner, after the simulator run |
| D13 | `PillButton` `quiet` = no fill, outline `border` token at `borderWidth`÷2. Disabled keeps its appearance's colours at opacity 0.4 (named constant; opacity is outside D6's colour/size/radius scope). Replaces the mock's disabled grey fill | owner "1 yes" |
| D14 | iOS `fitToContents`: the content's bottom padding is `max(baseSize×5 − insets.bottom, baseSize)` (0 without default margins), because UIKit adds the bottom safe area under a custom detent's content. Target: the reference's 36 pt under the footer | owner "2 yes" |
| D15 | **Corner radius = `theme.borderRadius` as is, never multiplied**, like every existing component (Button, TextInput, SelectInput, DateTimeInput, SegmentedControl). PillButton (both sizes), OptionCard and the Android sheet corners use it; they are rounded rectangles, not capsules. Radio ring/dot and checkbox box follow RadioOptionItem/CheckboxOptionItem (ring `baseSize`×4 radius ×2, dot ×2 radius ×1, box ×4 radius ×1). Supersedes D6's "`borderRadius` × n" and the mock's ×3/×2/×0.5. The reference screenshots are a direction; Atlas tokens and the library's existing patterns win where they differ | owner: "the screenshots were a direction while holding to Atlas's tokens and design principles" |

## Sheet 4.0 API

```ts
export type SheetProps = {
  open: boolean;
  /** Called with false after a swipe, a backdrop tap or Android back. */
  setOpen: (open: boolean) => void;        // a useState setter still fits
  title?: string;                          // replaces `header`: centred, h2
  subtitle?: string;                       // low-contrast line under the title
  headerComponent?: React.ReactNode;       // replaces the title block
  footer?: React.ReactNode;                // pinned under the content
  children?: React.ReactNode;
  disableScroll?: boolean;
  defaultMargins?: boolean;                // padding baseSize×5 (default true)
  detents?: "fitToContents" | number[];    // default "fitToContents"
  containerStyle?: StyleProp<ViewStyle>;   // the content box inside the native sheet
  testID?: string;
};
```

Removed (Breaking): `header` (→ `title`), `transparent`, `footerPadding`; the backdrop fade and `SheetHeader`'s divider look. `SheetHeader` stays exported, redrawn as the centred title block (OneRM doesn't import it). `setOpen` widens from `Dispatch<SetStateAction<boolean>>` (not breaking).

Behaviour: `open=false` from the app dismisses natively; `onNativeDismiss` → `setOpen(false)`. iOS 26+ (`parseInt(Platform.Version) >= 26`): `nativeContainerStyle` unset (glass). iOS 18–25 and Android: `backgroundColor: theme.colors.backgroundPrimary`. Android: `preferredCornerRadius: theme.borderRadius * 3`. iOS corners are the system's (not set).

## Owner gate

### Task 0: approve the final mock (STOP)

`.hermes/plans/assets/sheet-glass/final-mock.html` (Approve / Send changes). On approval: record `Rev. 2`, then run Task 1 onward in the same turn.

## Phase 1: the library (branch `feat/sheet-v4`, worktree `../AtlasDesignSystem-sheet-v4`)

### Task 1 (lead, serial)
1. `git worktree add ../AtlasDesignSystem-sheet-v4 -b feat/sheet-v4 master`; move this plan and `assets/sheet-glass/` (plus spike 001's `contact-ios.png` / `contact-android.png` as `assets/sheet-glass/spike-001-*.png`) into it; first commit; delete the checkout copies.
2. Own installs: root and `example/` `yarn install --frozen-lockfile`, `example/ios` `pod install` (Node 22 from `.nvmrc`).
3. Root: devDependency `react-native-screens@4.30.1`; peer `"react-native-screens": "~4.30.1"` (required). Jest: a manual mock for `react-native-screens/experimental` (`FormSheet` renders children in a `View` while `isOpen`, and exposes `onNativeDismiss` through a test-only prop) wired in `jest.setup.js`; add `react-native-screens` to `transformIgnorePatterns` if needed.
4. Start the iOS 18 simulator runtime download in the background (`xcodebuild -downloadPlatform iOS -buildVersion 18.6`, ~8 GB; if that version is not offered, take the newest 18.x listed by `xcodebuild -downloadPlatform iOS -list` or `xcodes runtimes`).
5. Commit; gates green (`yarn lint`, `yarn test`, `yarn build`).

### Wave 1 (parallel agents, from the Task 1 commit)

| Agent | May edit | Must not touch |
|---|---|---|
| **A: Sheet** | `src/components/Sheet/**`, the four built-in inputs' `<Sheet>` call sites (`SelectInput`, `RadioOptionInput`, `CheckboxOptionInput`, `DateTimeInput`: `header` → `title`, drop `footerPadding`), their tests | `Button`, new components, `example/` |
| **B: PillButton + OptionCard** | `src/components/PillButton/**`, `src/components/OptionCard/**` (OptionCard, OptionCardGroup), `src/components/index.ts` exports | `Sheet`, built-in inputs, `example/` |

Both: D6 is a hard rule (a test reads the styles and fails on any colour that isn't a theme value; easiest: render with a custom theme whose tokens are unique and assert each style colour is one of them). Each component gets `*.test.tsx`: A tests open, programmatic close, `onNativeDismiss` → `setOpen(false)`, lazy mount (children absent while closed), title/subtitle/footer render, iOS 26 vs 25 vs Android container props (mock `Platform`). B tests appearances × disabled × size (colours from a custom theme), `loading` hides the label, OptionCardGroup single vs multiple selection, `accessibilityRole` radio/checkbox + `accessibilityState`. `CheckboxOptionInput` and `DateTimeInput` footers switch from `Button` to `PillButton filled` in the integration task, not in wave 1.

### Task 2 (lead, integration)
1. Merge A and B; swap the two Save footers to `PillButton`; `yarn lint && yarn test && yarn build`; `npm pack --dry-run` (no tests in the tarball).
2. Example app: fix `CustomDarkTheme.isDarkTheme` (false → true); gallery pages for PillButton and OptionCard; rewrite `sheetGallery.tsx` as the spike's "Personal details" screen on the real components (screen ScrollView with `keyboardShouldPersistTaps="handled"`); remove nothing else.
3. Simulators: iOS 27.0 iPhone Air (27.1 only offers "iPhone Duo"), the iOS 18 runtime from Task 1 (iPhone 16), Android `Medium_Phone_API_36.1` read-only on port 5602. Capture each sheet (stress, experience, weight, name+keyboard, long list) in Night-like dark and light; Maestro smoke over Select/Radio/Checkbox/DateTime inputs. Compare against `final-mock.html` and spike 001's captures; read Metro WARN lines.
4. `npm version 4.0.0-beta.0 --no-git-tag-version`; CHANGELOG `## [4.0.0-beta.0]` with Breaking / Added and a migration list (`header`→`title`, removed props, new peer, iOS 18+, Appearance note, outer ScrollView note); README section for Sheet / PillButton / OptionCard. Humanizer pass on CHANGELOG + README (public), logged.
5. `git merge --no-ff feat/sheet-v4` into `master`, `git tag v4.0.0-beta.0`; remove the worktree and branch; delete the three spike worktrees and branches (the decision lives here and in the captures copied in Task 1). No push, no publish.
6. Report: what ran where, captures, the push + `npm publish --tag beta` commands for the owner.

## Phase 2: OneRM (outline; exact edits written after Phase 1's as-built)

Gate: the owner has pushed and published `4.0.0-beta.0`. Worktree with its own `node_modules`: `yarn add atlas-design-system@4.0.0-beta.0`; delete `patches/atlas-design-system+3.3.0.patch` (everything it carries is in 3.5.0, checked by the `dist` diff); iOS deployment target 16.4 → 18 (`app.json` build properties, widget/extension targets, Podfile.properties) with a release-notes line; migrate the six `<Sheet>` call sites (`header` → `title`, `ColorPicker`'s `defaultMargins={false} disableScroll`, `ExerciseFilterModal` / `MuscleGroupModal` header components); rewrite `test/sheet.test.tsx` for the native close path; `yarn test:ci`, lint, Maestro flows that open sheets (table in `e2e/README.md`), Android check of the plate calculator and filters.

## Owner device checklist (Phase 1, example app on your iPhone)

1. Gallery → Sheet. Tap **Stress level**. Expect: the sheet floats with a gap on the sides and bottom and you can see the list blurred through it. Tap **Moderate**, then **Save**: the row now says Moderate.
2. Open **Experience** and swipe the sheet down. Expect: it follows your finger and closes; the row is unchanged.
3. Open **Name**. Expect: the keyboard opens and the sheet sits on top of it with Cancel and Save visible. Change the name, tap Save once: it saves (one tap, not two).
4. Open **Long list**. Expect: the sheet goes full height and turns opaque; the list scrolls; Cancel/Save stay at the bottom.
5. Settings → Dark Mode off, repeat 1. Expect: light glass, black Save pill with light text.
6. Tell me anything that felt off against a system sheet (drag, spring, the glow when you touch the sheet).

## Risks
- `react-native-screens/experimental` can change in a minor: peer pinned `~4.30.1`; rerun the example captures on every bump.
- fitToContents mount-order bug (needs the lazy mount) and Android keyboard lag: file upstream issues after the beta.
- iOS 18 runtime download may be slow; Task 2's iOS 18 captures wait for it, nothing else does.
