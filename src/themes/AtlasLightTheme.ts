import { AtlasTheme } from "../types";

import { ATLAS_TYPOGRAPHY } from "./typography";

/**
 * Atlas's light theme: a white page, grey cards a step darker than the page
 * and controls a step darker again, a blue accent, green and red only for
 * status. (Cards are never lighter than the page: owner's rule.)
 */
export const ATLAS_LIGHT: AtlasTheme = {
  size: {
    baseSize: 5,
  },
  borderWidth: 2,
  borderRadius: 16,
  keyboardAppearance: "light",
  colors: {
    primary: "#0071E3",
    primaryLowContrast: "#A7C7EA",
    secondaryPositive: "#1A7F37",
    secondaryNegative: "#D70015",
    secondaryWarning: "#9E5E00",
    foreground: "#3C3C43",
    foregroundHighContrast: "#000000",
    foregroundLowContrast: "#6C6C70",
    foregroundPrimary: "#0066CC",
    foregroundNegative: "#D70015",
    foregroundOnPrimary: "#FFFFFF",
    border: "#AEAEB2",
    borderSecondary: "#D1D1D6",
    backgroundPrimary: "#FFFFFF",
    backgroundOnPrimary: "#F2F2F7",
    backgroundControl: "#DEDEE3",
  },
  typography: ATLAS_TYPOGRAPHY,
  isDarkTheme: false,
  LIGHT_BAR_STYLE: "light-content",
  DARK_BAR_STYLE: "dark-content",
};
