import React, { useCallback } from "react";
import { StyleSheet, View } from "react-native";

import { useThemedStyle } from "../../../hooks/useThemedStyle";
import { Text } from "../../Text";

export type SheetHeaderProps = {
  /** Centred h2 title. */
  title?: string;
  /** Low-contrast line under the title. */
  subtitle?: string;
  /** Replaces the title block. */
  children?: React.ReactNode;
};

/**
 * The top of a Sheet: a centred title with an optional subtitle, or custom
 * content. Spaced baseSize × 5 from what follows; no divider.
 */
function SheetHeader({ title, subtitle, children }: SheetHeaderProps) {
  const { styles } = useStyles();

  if (children) {
    return <View style={styles.custom}>{children}</View>;
  }

  if (!title && !subtitle) {
    return null;
  }

  return (
    <View style={styles.titleBlock}>
      {!!title && (
        <Text category="h2" accessibilityRole="header" style={styles.title}>
          {title}
        </Text>
      )}
      {!!subtitle && (
        <Text category="p1" contrast="low" style={styles.subtitle}>
          {subtitle}
        </Text>
      )}
    </View>
  );
}

const useStyles = () =>
  useThemedStyle(
    useCallback(
      (theme) =>
        StyleSheet.create({
          titleBlock: {
            alignItems: "center",
            gap: theme.size.baseSize * 2,
            paddingBottom: theme.size.baseSize * 5,
          },
          title: {
            textAlign: "center",
            color: theme.colors.foregroundHighContrast,
          },
          subtitle: { textAlign: "center" },
          custom: { paddingBottom: theme.size.baseSize * 5 },
        }),
      []
    )
  );

export default SheetHeader;
