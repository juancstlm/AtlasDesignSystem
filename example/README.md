# Atlas Design System — example app

The development harness and component gallery for [`atlas-design-system`](../). Every
component in the library has a screen here, so this is both the place to build new
components and a visual reference for existing ones.

- **Expo SDK 58** / React Native 0.88 / React 19.3
- New Architecture only (the legacy architecture was removed in React Native 0.85)
- Routing via `expo-router` v58 with typed routes
- Node 22 or later (`nvm use` reads the repo's `.nvmrc`)

## Running it

```bash
cd example
yarn
yarn ios      # or: yarn android
```

`yarn ios` / `yarn android` run `expo run:*`, which builds the native project. The
`ios/` and `android/` directories are committed; regenerate them with
`npx expo prebuild --clean` after changing native config in `app.json`.

## How it links to the library

There is no `atlas-design-system` entry in `package.json` and no symlink. The
library is resolved straight from source:

- **Metro** — `metro.config.js` maps `atlas-design-system` to `../src` via
  `resolver.extraNodeModules`, and adds `../src` to `watchFolders` so edits to the
  library hot-reload.
- **TypeScript** — `tsconfig.json` maps the same specifier to `../src`.

Both point at `../src` rather than the built `../dist`, so you never need to run
`yarn build` in the library to work on the example.

## Layout

| Path | What's in it |
| --- | --- |
| `app/(tabs)/(gallery)/` | One screen per component, plus `colorsGallery` for the theme palette |
| `app/(tabs)/settings.tsx` | Light/dark theme toggle |
| `common/theme/` | `ThemeProvider`, the custom dark theme, and the theme-id context |
| `components/` | Helpers used by the gallery screens |

Adding a component to the gallery means adding a screen under
`app/(tabs)/(gallery)/`, registering it in that group's `_layout.tsx`, and linking
to it from `index.tsx`.

## Checks

```bash
npx tsc --noEmit   # type-checks the app and the library source together
yarn lint          # eslint-config-expo, flat config
```
