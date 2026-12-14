import { AtlasTheme } from "../types";

import { ATLAS_TYPOGRAPHY } from "./typography";

/**
 * Atlas's dark theme: a black page, dark grey cards and lighter grey
 * controls, a blue accent, green and red only for status.
 */
export const ATLAS_DARK: AtlasTheme = {
  size: {
    baseSize: 5,
  },
  borderWidth: 2,
  borderRadius: 16,
  keyboardAppearance: "dark",
  colors: {
    primary: "#0A84FF",
    primaryLowContrast: "#1F3F66",
    secondaryPositive: "#30D158",
    secondaryNegative: "#FF453A",
    secondaryWarning: "#FFD60A",
    foreground: "#D1D1D6",
    foregroundHighContrast: "#FFFFFF",
    foregroundLowContrast: "#8E8E93",
    foregroundPrimary: "#409CFF",
    foregroundNegative: "#FF453A",
    foregroundOnPrimary: "#FFFFFF",
    border: "#545458",
    borderSecondary: "#38383A",
    backgroundPrimary: "#000000",
    backgroundOnPrimary: "#1C1C1E",
    backgroundControl: "#2C2C2E",
  },
  typography: ATLAS_TYPOGRAPHY,
  isDarkTheme: true,
  LIGHT_BAR_STYLE: "light-content",
  DARK_BAR_STYLE: "dark-content",
};
