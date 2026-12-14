import { FontWeights, Typography } from "../types";

// The platform's own font: SF Pro on iOS, Roboto on Android.
const fontFamily = "System";
const bold: FontWeights = "700";
const semibold: FontWeights = "600";

/**
 * The type scale both Atlas themes share, close to iOS's text styles: Large
 * Title (h1xl), Title 1 (h1), Title 2 (h2), Headline (h3), a semibold
 * Subheadline for labels and values (p1), Footnote (p2) and Caption 2 (p3).
 */
export const ATLAS_TYPOGRAPHY: Typography = {
  h1xl: { fontSize: 34, lineHeight: 41, fontFamily, fontWeight: bold },
  h1: { fontSize: 28, lineHeight: 34, fontFamily, fontWeight: bold },
  h2: { fontSize: 22, lineHeight: 28, fontFamily, fontWeight: bold },
  h3: { fontSize: 17, lineHeight: 22, fontFamily, fontWeight: semibold },
  p1: { fontSize: 15, lineHeight: 20, fontFamily, fontWeight: semibold },
  p2: { fontSize: 13, lineHeight: 18, fontFamily, fontWeight: "400" },
  p3: { fontSize: 11, lineHeight: 13, fontFamily, fontWeight: "500" },
};
