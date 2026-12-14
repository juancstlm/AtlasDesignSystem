import { useCallback, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import {
  Button,
  ButtonAppearance,
  Text,
  useThemedStyle,
} from "atlas-design-system";

const APPEARANCES: ButtonAppearance[] = [
  "primary",
  "secondary",
  "destructive",
  "plain",
];

const LABELS: Record<ButtonAppearance, string> = {
  primary: "Continue",
  secondary: "Not now",
  destructive: "Delete Workout",
  plain: "Cancel",
};

/**
 * Every appearance, enabled and disabled, on the page and on a card; the
 * small size beside a title; loading; and a sheet-style footer row.
 */
export default function ButtonGallery() {
  const { styles } = useStyles();
  const [presses, setPresses] = useState(0);
  const [loading, setLoading] = useState(false);
  const onPress = () => setPresses((n) => n + 1);

  return (
    <ScrollView testID="button-gallery" contentContainerStyle={styles.container}>
      <View style={styles.titleRow}>
        <Text category="h2">Exercises</Text>
        <Button
          testID="button-small"
          appearance="secondary"
          size="small"
          text="Edit"
          onPress={onPress}
        />
      </View>
      <Text testID="button-presses" contrast="low">
        {`Presses: ${presses}`}
      </Text>
      {APPEARANCES.map((appearance) => (
        <View key={appearance} style={styles.section}>
          <Text category="p2" contrast="low">
            {appearance}
          </Text>
          <Button
            testID={`button-${appearance}`}
            appearance={appearance}
            text={LABELS[appearance]}
            onPress={onPress}
          />
          <Button
            testID={`button-${appearance}-disabled`}
            appearance={appearance}
            text={LABELS[appearance]}
            disabled
            onPress={onPress}
          />
        </View>
      ))}
      <View style={styles.section}>
        <Text category="p2" contrast="low">
          on a card
        </Text>
        <View style={styles.card}>
          {APPEARANCES.map((appearance) => (
            <Button
              key={appearance}
              appearance={appearance}
              text={LABELS[appearance]}
              onPress={onPress}
            />
          ))}
        </View>
      </View>
      <View style={styles.section}>
        <Text category="p2" contrast="low">
          small
        </Text>
        <View style={styles.row}>
          {APPEARANCES.map((appearance) => (
            <Button
              key={appearance}
              appearance={appearance}
              size="small"
              text={appearance}
              onPress={onPress}
            />
          ))}
        </View>
      </View>
      <View style={styles.section}>
        <Text category="p2" contrast="low">
          loading (tap)
        </Text>
        <Button
          testID="button-loading"
          text="Submit"
          loading={loading}
          onPress={() => {
            setLoading(true);
            setTimeout(() => setLoading(false), 2000);
          }}
        />
        <View style={styles.row}>
          <Button size="small" text="Loading" loading />
          <Button size="small" appearance="secondary" text="Loading" loading />
        </View>
      </View>
      <View style={styles.section}>
        <Text category="p2" contrast="low">
          sheet footer
        </Text>
        <View style={[styles.card, styles.footerRow]}>
          <Button
            appearance="secondary"
            text="Not now"
            onPress={onPress}
            containerStyle={styles.grow}
          />
          <Button text="Continue" onPress={onPress} containerStyle={styles.grow} />
        </View>
      </View>
    </ScrollView>
  );
}

const useStyles = () =>
  useThemedStyle(
    useCallback(
      (t) =>
        StyleSheet.create({
          container: {
            rowGap: t.size.baseSize * 5,
            padding: t.size.baseSize * 4,
            paddingBottom: t.size.baseSize * 12,
          },
          titleRow: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          },
          section: { rowGap: t.size.baseSize * 2 },
          card: {
            backgroundColor: t.colors.backgroundOnPrimary,
            borderRadius: t.borderRadius,
            padding: t.size.baseSize * 3,
            rowGap: t.size.baseSize * 2,
          },
          row: {
            flexDirection: "row",
            flexWrap: "wrap",
            alignItems: "center",
            gap: t.size.baseSize * 2,
          },
          footerRow: { flexDirection: "row", columnGap: t.size.baseSize * 3 },
          grow: { flex: 1 },
        }),
      []
    )
  );
