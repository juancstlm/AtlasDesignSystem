import { createContext } from "react";

import { AtlasTheme } from "../types";
import { ATLAS_LIGHT } from "../themes";

export const ThemeContext = createContext<AtlasTheme>(ATLAS_LIGHT);

/**
 * The words Atlas draws itself, such as the Cancel and Save buttons at the
 * bottom of a sheet. Atlas has no translations: a translated app provides its
 * own words once, at its root, next to `ThemeContext.Provider`.
 */
export type AtlasLabels = {
  save: string;
  cancel: string;
};

export const DEFAULT_ATLAS_LABELS: AtlasLabels = {
  save: "Save",
  cancel: "Cancel",
};

export const AtlasLabelsContext =
  createContext<AtlasLabels>(DEFAULT_ATLAS_LABELS);