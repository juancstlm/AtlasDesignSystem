# One Button: merge Button and PillButton into one component

Rev. 0 (2026-12-13): findings and round-1 board. Nothing has been built yet. The owner picks on the board.

Owner ask (verbatim): "Now we need to look at why ADS has two diferent button components. We should strive for one in one style. that carries the whole app, into a new modern look that matches the theme and other components."

## Findings

- `Button` is from 1.x. It has `primary | secondary | destructive`, all filled. Its height is about 42 pt, set by padding (`baseSize`×2 vertical plus the h3 line).
  - Disabled swaps the fill to `primaryLowContrast`.
  - It uses `TouchableOpacity` with the default dim and sets no accessibility role.
  - In dark mode the secondary is white on `foregroundLowContrast` #8E8E93, which is 3.3:1.
  - `destructiveText` (label on `backgroundPrimary`) is defined but never applied.
- `PillButton` came in 4.0.0-beta.0 (plan `2026-12-13_153234-sheet-v4-native-formsheet.md`, D5). It has `filled | quiet | plain` and `regular` 55 / `small` 35.
  - Disabled fades to 0.4 (D13). Quiet is outlined with `border` at `borderWidth`÷2.
  - It sets the a11y role and its disabled and busy states.
  - Corners use `borderRadius` as is (D15).
  - It was added next to Button so OneRM's buttons would not change look during the beta.
- Where each is used:
  - OneRM `atlas-themes` uses 44 `<Button>` and 0 `<PillButton>`. Of the 44: 24 default, 1 explicit primary, 8 destructive and 6 secondary (Cancel, Back, Not now, Keep). 5 more pick their appearance by state, sometimes using `secondary` as a stand-in for disabled.
  - 6 of those call sites pass `containerStyle`, and 8 pass `loading`.
  - OneRM also has its own `TextButton` (5 uses) and `OutlineButton` (3), because Button has no text-only or outlined look.
  - Inside Atlas, only the Save footers of `CheckboxOptionInput` and `DateTimeInput` use PillButton.

## Round 1 board (`assets/one-button/`)

`build_board.py` writes `01-why.html`, `02-looks.html` and `03-sizes.html` as static markup, drawn from the beta.3 token values. `check.sh` builds them and screenshots and probes each one at 1400 and 670 px. All three are under 1,100 px tall at 670 px.

| # | Choice | Options (recommended first) |
|---|---|---|
| 1 | Which component stays | A `Button` absorbs PillButton (same prop names; adds `size`, `plain`) · B `PillButton` stays · C both, Button wraps |
| 2 | Main fill | A accent (`primary` / `foregroundOnPrimary`), which follows the Accent trial · B high contrast (`foregroundHighContrast` / `backgroundPrimary`) |
| 3 | Secondary | A `backgroundControl` fill + `foregroundPrimary` label · B control fill + `foregroundHighContrast` label · C outline (`border`, `borderWidth`÷2) + `foregroundLowContrast` |
| 4 | Destructive | A control fill + `secondaryNegative` label · B `secondaryNegative` fill + white label |
| 5 | Heights | A 55 / 35 (`baseSize`×11 / ×7) · B 45 / 35 (×9 / ×7) |

Already decided (sent in chat, vetoable):
- D1: `plain` has an accent label and no fill, and replaces OneRM's TextButton.
- D2: disabled keeps its colours and fades to 0.4.
- D3: radius is `borderRadius`, with no multiplier.
- D4: pressed dims to 0.6 with no animation. The button gets its a11y role and states, and a spinner in the label colour.
- D5: released as 4.0.0-beta.4, Breaking (PillButton removed), tests first. It is not published without the owner.
- D6: the OneRM swap is its own round on `atlas-themes`.

Contrast (WCAG) of the recommended set:

| Theme | Primary label | Secondary label | Destructive label | Control fill vs page / card |
|---|---|---|---|---|
| Light | 4.7 | 4.4 | 4.3 | 1.1 / 1.3 |
| Dark | 3.6 (large text) | 4.9 | 4.1 | 1.5 / 1.2 |

## Picks

(pending)
