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

Rev. 1 (2026-12-14). Owner sent (verbatim): "One button board: go with all recommendations (1A 2A 3A 4A 5A), D1–D6 as listed." All five were the pre-recommended options, and none was changed.

| Row | Decision |
|---|---|
| P1 | `Button` stays and absorbs PillButton. `PillButton` is removed (Breaking, beta.4). |
| P2 | `primary` is `colors.primary` fill with a `foregroundOnPrimary` label. |
| P3 | `secondary` is `backgroundControl` fill with a `foregroundPrimary` label. |
| P4 | `destructive` is `backgroundControl` fill with a `secondaryNegative` label. |
| P5 | `size`: `regular` height `baseSize`×11 (h3 label), `small` ×7 (p1 label). |
| D1 | `plain` has no fill and a `foregroundPrimary` label. |
| D2 | Disabled keeps its colours, at opacity 0.4. |
| D3 | Radius is `borderRadius`. |
| D4 | Pressed is opacity 0.6 with no animation. It has role `button`, `accessibilityState` disabled/busy, and the spinner takes `labelColor`. |
| D5 | Released as beta.4, tests first. |
| D6 | The OneRM swap is a later round. |

API: `text`, `onPress`, `appearance?: 'primary'|'secondary'|'destructive'|'plain'` (default primary), `size?: 'regular'|'small'`, `disabled`, `loading`, `testID`, `containerStyle`, `accessibilityLabel`. Horizontal padding is `baseSize`×4.

`useButtonStyles` turned out to be exported from the package index (`export *` in `Button/index.ts`); OneRM does not use it. Its signature changes, which is listed under Breaking in the CHANGELOG.

## Tasks

1. Port `PillButton.test.tsx` to `Button.test.tsx` and assert the picks (red first).
2. Rewrite Button and its styles. Remove PillButton. The two Save footers go back to `Button`.
3. Example: merge the two gallery pages into one Button page (every appearance × size × disabled × loading) and drop the PillButton route.
4. CHANGELOG `[4.0.0-beta.4]` (Breaking: PillButton removed, with a rename map; Changed: Button look), README, then the gates.
5. Simulator captures of the Button page in Light and Dark, reviewed.
6. Version, merge and tag locally. No push and no publish.

## As built

Rev. 2 (2026-12-14): built as v4.0.0-beta.4.
- `Button` is now on `Pressable`. Pressed state comes from Pressable's `pressed` style, with no animation.
- `PillButton`, its gallery page and its route are removed. The two Save footers use `Button`. The example's Sheet page uses `secondary` where it had `quiet`.
- Tests: `Button.test.tsx` was ported from PillButton's (64 cases, including the token sweep and a press test that drives the responder). The full suite is 259 tests.
- Simulator captures were taken on iPhone Air iOS 27 in both themes: the Button page (top and scrolled) and the Weight and Stress sheets. The contact sheets are in `assets/one-button/shots/as-built-{light,dark}.jpg`.
- Seen on the captures:
  - In Dark, a disabled secondary or destructive button on the black page is a faint fill with a dim label. It is still distinct from the enabled one (D2 as decided).
  - A small button that is loading shrinks to the spinner's width in a row, as PillButton did. This is open as a note.
