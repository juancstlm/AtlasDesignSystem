import { useMemo } from "react";
import { useWindowDimensions } from "react-native";

import { getFieldTextGrowth } from "../utils";

import { useTheme } from "./useTheme";

/**
 * `getFieldTextGrowth` at the live font scale: a change in the system's text
 * size lays the field out again.
 */
export const useFieldTextGrowth = () => {
  const theme = useTheme();
  const { fontScale } = useWindowDimensions();
  return useMemo(() => getFieldTextGrowth(theme, fontScale), [theme, fontScale]);
};
