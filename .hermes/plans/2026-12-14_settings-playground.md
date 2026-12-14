# Settings playground, then the settings spike

Rev. 0 (2026-12-14). Owner (verbatim): "Build out a mock settings page in the ADS example so that we can test a new ask about how multiple settings components that are used through OneRM can be made to harmonize. Page for now then we start a spke on making the settings rows and way the user selects settings and changes them more modern and establish the direction OneRm will use going forward"

Correction (verbatim): "I din't mean the oneRM settings exactly but a mock up page of settings like we have for exercise settings, timer settings etc. A sort of playground where we can mock up how the user selects things changes settings and views those settings explanations as if they were built in the app. so that we can establish a cohesive direction for settings and what uses for example a segemented control vs a picker or a radio option or text input. I guess rebuilding them is fine."

## Built (example app, Gallery › Mocks › Settings playground)
- `example/components/settingsPlayground/model.ts`: five screens as data (Bench Press Info tab, Plate Loading, Timer & Notifications, Workout, Appearance & Units), rebuilt from OneRM's labels and explanations. A setting has a kind (toggle, choice, multi, number, duration, link), an explanation, per-option explanations, and `when` for settings that depend on others.
- `SettingControl.tsx` maps a kind to a control. Choices follow the page's "Choices drawn as" switch: Today (as OneRM draws each one now), Picker, Segments or Radio. Segments take 2-4 options that fit (labels up to 18 / 11 / 8 characters for 2 / 3 / 4); anything else falls back to the picker with a note.
- `store.ts`: values and the choice style shared by the pages until the app closes.
- OneRM's own rows (LinkRow, RestRow, the filled NavigationListRow, SectionHeader) are copied in `example/components/settingsMock/oneRMRows.tsx`.

## Next: the spike
- Decide per kind: which control a choice uses (by option count, label length, whether options need explanations), how a number is changed (field in place vs row + sheet), where explanations sit, and one row shape for all of them.
- Input from OneRM's earlier spike (`~/workspace/OneRM-spike-settings-row`, `spikes/settings-row/README.md`): directions A inset grouped, B boxed two-line (recommended), C spec sheet; value + ⌄ for choices, value + › for pages, the whole switch row flips.
