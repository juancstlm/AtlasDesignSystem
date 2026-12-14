# Light theme, second stab, and the disabled option

Rev. 0 (2026-12-14): round-1 board. Nothing has been built yet.

Owner (verbatim): "Lets address a disabled option's ring or box. But also with addressing the "light" theme. Dark theme is fine but light just doesn't work for me with the card color being more white than the background. Lets take a second stab at it"

## Findings
- ATLAS_LIGHT today: page `#F2F2F7`, card `#FFFFFF`, control `#E5E5EA`. The card is lighter than the page, which the owner rejects. Dark is kept as is.
- Disabled option: `OptionCard`'s `indicatorDisabled` sets the ring or box border to `backgroundOnPrimary`. That is invisible on the light page and faint in Dark.
- `themes.test.ts` checks: card vs page > 1.05, control vs card > 1.2, text >= 4.5 on page and card, outline >= 1.9 on both. Option D (card = page) would need the card-vs-page rule changed.

## Board (`assets/light-theme/`)
`build_board.py` draws one OneRM-like screen per option from tokens. It also darkens any text token that drops under 4.5:1 on the new card. `check.sh` builds and screenshots the board.

| # | Choice | Options (recommended first) |
|---|---|---|
| 1 | Light surfaces | A white page `#FFFFFF`, grey card `#F2F2F7`, control `#DEDEE3` (warn `#A66300` → `#9E5E00`) · B grey page, darker grey card `#E5E5EA`, control `#D1D1D6` (6 text tokens darkened) · C warm white with a warm grey card `#F3F1EE` · D one white surface (no card fill) |
| 2 | Disabled option | A the whole option fades to 0.4 (like Button) · B border and ring in `borderSecondary`, with no fade |

## Picks
Rev. 1 (2026-12-14). Owner sent (verbatim): "Light theme board: go with the recommendations (1A 2A)."
- P1 (1A): ATLAS_LIGHT becomes page `backgroundPrimary` `#FFFFFF`, card `backgroundOnPrimary` `#F2F2F7`, control `backgroundControl` `#DEDEE3`, and `secondaryWarning` `#9E5E00` (4.5:1 on the new card). Every other token is unchanged. Dark is unchanged.
- P2 (2A): a disabled `OptionCard` (and so the Item wrappers and the picker sheets) keeps its colours and fades to 0.4 as a whole. The ring or box no longer takes the card colour.
- Rule to pin in `themes.test.ts`: in Light a card is darker than the page; in Dark it is lighter.

## As built
Rev. 2 (2026-12-14):
- `ATLAS_LIGHT` takes the P1 values. `themes.test.ts` pins the card/page order per theme and adds `secondaryWarning` to the 4.5:1 text check.
- `OptionCard`: `cardDisabled` (opacity 0.4) on the whole option. `indicatorDisabled` is removed.
- The suite is 298 tests.
- Simulator captures (iPhone Air iOS 27) of 11 gallery views in the new Light, plus the Option Card and Radio Option pages in Dark. Nothing is invisible: grey fields, rows and tracks show on the white page, and the "on a card" segmented track is white on the grey card. Disabled options fade with the ring visible in both themes.
- OneRM (later round): its Light spreads ATLAS_LIGHT, so every OneRM Light screen gets a white page with grey cards. OneRM's own `backgroundCard` and `backgroundCardControl` Light values need checking in that round.
