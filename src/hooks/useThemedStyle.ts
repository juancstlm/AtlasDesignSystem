import type { ImageStyle, TextStyle, ViewStyle } from 'react-native';
import { useMemo } from 'react';

import useTheme from '../hooks/useTheme';
import { AtlasTheme } from '../types/theme';

type NamedStyles<T> = { [P in keyof T]: ViewStyle | TextStyle | ImageStyle };

export declare type ThemedStyleCreator<T extends NamedStyles<unknown>> = (theme: AtlasTheme) => T;

export const useThemedStyle = <T extends NamedStyles<unknown>>(creator: ThemedStyleCreator<T>) => {
  const theme = useTheme();

  const styles = useMemo(() => creator(theme), [theme, creator]);

  return {
    theme,
    styles,
  };
};
