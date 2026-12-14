import { useEffect, useMemo, useState } from "react";
import { Appearance } from "react-native";
import { ThemeContext } from "atlas-design-system";
import {
  DefaultTheme,
  ThemeProvider as NavigationThemeProvider,
} from "expo-router/react-navigation";

import { getThemeFromId, ThemeIdContext } from ".";

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [id, setId] = useState<"light" | "dark">("light");

  const theme = useMemo(() => {
    return getThemeFromId(id);
  }, [id]);

  // System materials (the iOS 26+ Liquid Glass Sheet, the status bar) follow
  // the window's colour scheme, not the Atlas theme: keep them in step with
  // the in-app Dark Mode switch, as the Sheet README asks apps to do.
  useEffect(() => {
    Appearance.setColorScheme(id);
  }, [id]);

  const navigationTheme = useMemo(
    () => ({
      ...DefaultTheme,
      colors: {
        ...DefaultTheme.colors,
        background: theme.colors.backgroundPrimary,
        card: theme.colors.backgroundPrimary,
        primary: theme.colors.primary,
        text: theme.colors.foreground,
        border: theme.colors.border,
      },
    }),
    [theme]
  );

  return (
    <NavigationThemeProvider value={navigationTheme}>
      <ThemeContext.Provider value={theme}>
        <ThemeIdContext.Provider value={{ id, setId }}>
          {children}
        </ThemeIdContext.Provider>
      </ThemeContext.Provider>
    </NavigationThemeProvider>
  );
};
