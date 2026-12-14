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

(pending)
