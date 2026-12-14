import { useCallback, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import {
  PillButton,
  PillButtonAppearance,
  Text,
  useThemedStyle,
} from "atlas-design-system";

const APPEARANCES: PillButtonAppearance[] = ["filled", "quiet", "plain"];

export default function PillButtonGallery() {
  const { styles } = useStyles();
  const [presses, setPresses] = useState(0);
  const [loading, setLoading] = useState(false);
  const onPress = () => setPresses((n) => n + 1);

  return (
    <ScrollView
      testID="pill-gallery"
      contentContainerStyle={styles.container}
    >
      <Text testID="pill-presses" contrast="low">
        {`Presses: ${presses}`}
      </Text>
      {APPEARANCES.map((appearance) => (
        <View key={appearance} style={styles.section}>
          <Text category="h3">{appearance}</Text>
          <PillButton
            testID={`pill-${appearance}`}
            appearance={appearance}
            text="Continue"
            onPress={onPress}
          />
          <PillButton
            testID={`pill-${appearance}-disabled`}
            appearance={appearance}
            text="Disabled"
            disabled
            onPress={onPress}
          />
        </View>
      ))}
      <View style={styles.section}>
        <Text category="h3">small</Text>
        <View style={styles.row}>
          {APPEARANCES.map((appearance) => (
            <PillButton
              key={appearance}
              testID={`pill-small-${appearance}`}
              appearance={appearance}
              size="small"
              text={appearance}
              onPress={onPress}
            />
          ))}
          <PillButton size="small" text="disabled" disabled />
        </View>
      </View>
      <View style={styles.section}>
        <Text category="h3">loading</Text>
        <PillButton
          testID="pill-loading"
          text="Submit"
          loading={loading}
          onPress={() => {
            setLoading(true);
            setTimeout(() => setLoading(false), 2000);
          }}
        />
        <View style={styles.row}>
          <PillButton size="small" text="Loading" loading />
          <PillButton
            size="small"
            appearance="quiet"
            text="Loading"
            loading
          />
        </View>
      </View>
      <View style={styles.section}>
        <Text category="h3">Sheet footer</Text>
        <View style={styles.footerRow}>
          <PillButton
            testID="pill-row-cancel"
            appearance="plain"
            text="Cancel"
            onPress={onPress}
            containerStyle={styles.grow}
          />
          <PillButton
            testID="pill-row-save"
            text="Save"
            onPress={onPress}
            containerStyle={styles.grow}
          />
        </View>
        <View style={styles.footerRow}>
          <PillButton
            appearance="quiet"
            text="Cancel"
            onPress={onPress}
            containerStyle={styles.grow}
          />
          <PillButton
            text="Save"
            disabled
            containerStyle={styles.grow}
          />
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
          section: { rowGap: t.size.baseSize * 2 },
          row: {
            flexDirection: "row",
            flexWrap: "wrap",
            alignItems: "center",
            gap: t.size.baseSize * 2,
          },
          footerRow: { flexDirection: "row", gap: t.size.baseSize * 4 },
          grow: { flex: 1 },
        }),
      []
    )
  );
