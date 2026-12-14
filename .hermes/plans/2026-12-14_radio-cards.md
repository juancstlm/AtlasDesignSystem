# Radio cards: option cards in the picker sheets, Cancel / Save as the sheets' default

Rev. 0 (2026-12-14): findings and round-1 board. Nothing has been built yet.

Owner asks (verbatim):
- "Now lets change the Radio Option group to use the radio group from the option card component. Grill me on this."
- While the board was being drawn: "All the sheets in ADS should default to the cancel / save bottom buttons to save"

## Findings

Atlas has four sheets of its own, and each looks different:

| Component | Rows today | Saving today | OneRM uses |
|---|---|---|---|
| `RadioOptionInput` | `RadioOptionItem` rows, ring on the left | a tap saves and closes | 0 |
| `SelectInput` | outlined `SelectionItem` rows, centred text, no indicator | a tap saves and closes | 8 (Settings: workout, appearance; workout log) |
| `CheckboxOptionInput` | `CheckboxOptionItem` rows, box on the left | Save footer (primary) | 0 |
| `DateTimeInput` | the system picker | Save footer | 0 |

- `OptionCardGroup` takes `{ value, label, description?, disabled? }`. The pickers use `Option<T>` `{ value, label, selected }`.
- OneRM uses `RadioOptionItem` (plate loading, `RadioRow` x2) and `CheckboxOptionItem` (5 places) on its own screens. Those stay exported.
- Atlas has no `ThemeProvider` component. OneRM wraps the app in `ThemeContext.Provider`, so option 4A is a new labels context.
- Spike: `RadioOptionInput` on `OptionCardGroup`, in two forms: (A) tap closes; (B) Save only, then Cancel + Save with secondary or plain Cancel. Captured in both themes, then reverted. The diff is in `assets/radio-cards/spike.patch`.
- Spike pitfall: `CI=1 npx expo start` turns off reloads, so edits never reach the app. A worktree needs its own installs, because a symlinked `node_modules` loads React Native twice.

## Round 1 board (`assets/radio-cards/`, `build_board.py`, `check.sh`)

| # | Choice | Options (recommended first) |
|---|---|---|
| 1 | Which sheets get option cards | A Radio + Select + Checkbox · B Radio + Select · C Radio only |
| 2 | How sheets default to Cancel / Save | A `Sheet` `onSave` draws them (`footer` still overrides) · B each picker draws its own |
| 3 | Cancel look | A secondary · B plain |
| 4 | Where the words come from | A set once at the app root (labels context, English default) · B props per sheet |
| 5 | Save when nothing changed | A always enabled · B disabled until the pick changes |

Readings stated in chat (R1–R6, vetoable):
- R1: a tap only selects. Cancel, a swipe down or a tap outside throws the pick away.
- R2: `DateTimeInput` gets Cancel + Save too.
- R3: `renderOption` stays. Custom rows go through the same draft and Save.
- R4: `Option<T>` gains optional `description` and `disabled`, which the cards show.
- R5: `RadioOptionItem` and `CheckboxOptionItem` stay exported (OneRM's own screens).
- R6: 4.0.0-beta.5, Breaking (pickers no longer save on tap), tests first. OneRM adoption is a separate round.

## Picks

Rev. 1 (2026-12-14). Owner (verbatim): "All recommendations except 3 go with B there". That is 1A 2A 3B 4A 5A, with R1–R6 as listed.

| Row | Decision |
|---|---|
| P1 | Radio, Select and Checkbox pickers draw `OptionCardGroup`: radio cards for Radio and Select, checkbox cards for Checkbox. |
| P2 | `Sheet` takes `onSave`. With it and no `footer`, the sheet draws Cancel and Save. Cancel closes without saving. Save calls `onSave`, then closes. `footer` still replaces both. |
| P3 | Cancel is `plain` (text only) and Save is `primary`. They share the row (`flex: 1` each). |
| P4 | Labels context `AtlasLabelsContext` (`{ save: "Save", cancel: "Cancel" }` by default), provided once at the app root. |
| P5 | Save is always enabled. |
| R1 | A tap only selects. Cancel, a swipe down or a tap outside throws the pick away. The draft resets each time the sheet opens. |
| R2 | DateTimeInput uses `onSave` (Cancel + Save). Android's system date dialog is unchanged. |
| R3 | `renderOption` stays. Its `onPress` sets the draft, and the option it gets reports `selected` from the draft. |
| R4 | `Option<T>` gains optional `description` and `disabled`. |
| R5 | `RadioOptionItem` and `CheckboxOptionItem` stay exported. |
| R6 | 4.0.0-beta.5, Breaking, tests first. The OneRM swap is a later round. |

## As built

Rev. 2 (2026-12-14): built as v4.0.0-beta.5.
- `Sheet` takes `onSave`. It draws Cancel (`plain`) and Save (`primary`), each `flex: 1`, with a `baseSize`×3 gap between them. Their testIDs are `${testID}-cancel` and `${testID}-save`. `footer` wins over `onSave`.
- `AtlasLabelsContext` and `DEFAULT_ATLAS_LABELS` live in `src/context`, beside `ThemeContext`.
- `src/components/OptionCard/PickerOptions.tsx` is internal (not exported). It holds `useOptionsDraft` and `PickerOptions`, which are shared by Select, Radio and Checkbox. `SelectInput/components/SelectionItem` is removed; it was never exported.
- DateTimeInput passes `onSave` instead of its own footer.
- Example: the Sheet page's stress, experience, long and fixed sheets use `onSave`. The name and weight sheets keep a custom `footer`, because their Save is disabled until the draft is valid, which shows a footer replacing the buttons.
- Tests: `src/components/pickerSheets.test.tsx` covers Radio and Select (each with 7 cases) and Checkbox (3 cases), plus labels. Sheet has 7 Cancel / Save cases, and DateTimeInput has an iOS Cancel / Save case. The suite is 284 tests.
- Simulator (iPhone Air iOS 27, Light and Dark): I captured the Radio, Select, Checkbox, Date and Sheet-page stress sheets. All show the cards (or the date wheels) with Cancel / Save. Contact sheets are `shots/as-built-{light,dark}.jpg`.

## Round 2: the standalone radio

Rev. 3 (2026-12-14). Owner (verbatim):
- "What I originally meant is that the radio option component should be the one from the option card page and the same one that is used inside the sheet."
- "Essentially pull the component out of the sheet, make it a standalone component and it will replace the one in the radio option page"
- "1b, 2 — don't change the prop names if caption works for the bottom text then that's fine, 3a, 4a, 5a"

Decisions:
- `RadioOptionItem` keeps its name and props, and draws the sheet's bordered option (`OptionCard` radio).
- The subtitle is `option.description`, the field OneRM's caption maps to. No prop is renamed. `renderItem` still works and draws inside the option.
- `CheckboxOptionItem` gets the same treatment (`OptionCard` checkbox).
- The example's Radio Option page is redrawn, and a new Checkbox Option page sits beside it.
- The unpublished beta.4 and beta.5 are folded back into Unreleased: the local tags are deleted and the version goes back to 4.0.0-beta.3. From now on there are no version bumps until the owner asks.

As built:
- `OptionCard` gains `children`. `RadioOptionItem` and `CheckboxOptionItem` are thin wrappers over it. Tests assert that their styles equal OptionCard's and that they are not separate drawings.
- The suite is 296 tests. Simulator captures of the Radio and Checkbox pages next to their sheets, in Light and Dark, look the same.
- OneRM (later round): 3 RadioOptionItem and 5 CheckboxOptionItem uses become bordered options. Their lists need a gap between items, and the muscle-group pills and Target Review rows go inside the bordered option.

## Round 3: one standalone option

Rev. 4 (2026-12-14). Owner (verbatim): "Go ahead. Leave the "Item" components here for now and mark them as deprecated. to be removed in a future version as to not break anything right now and then we do a atlas pass on them to move them and in a follow up 4.1.x we remove them for good"

- `OptionCard` is the standalone option (radio, or checkbox with `variant="checkbox"`). `OptionCardGroup` lays out a list of them and tracks the selection.
- `RadioOptionItem` and `CheckboxOptionItem` stay and keep working, marked `@deprecated` (removal in 4.1) on the component and its props type. CHANGELOG "Deprecated" gives the before/after.
- The example's Radio Option and Checkbox Option pages are now drawn with `OptionCard`.
- Next steps:
  1. The OneRM adoption pass moves its 3 RadioOptionItem and 5 CheckboxOptionItem uses to `OptionCard` / `OptionCardGroup`, with `renderItem` content as children.
  2. 4.1.x deletes both wrappers, their tests and exports.
