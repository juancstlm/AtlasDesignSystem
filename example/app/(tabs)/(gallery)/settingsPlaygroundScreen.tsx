/**
 * Settings playground, one settings screen (`?screen=` an id from
 * `SCREENS`), drawn by `SettingControl` with the page's choice style.
 */
import { useCallback } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { Stack, useLocalSearchParams } from "expo-router";
import { Text, useThemedStyle } from "atlas-design-system";

import ChoiceStyleSwitch from "@/components/settingsPlayground/ChoiceStyleSwitch";
import SettingControl from "@/components/settingsPlayground/SettingControl";
import { screenById } from "@/components/settingsPlayground/model";
import { usePlayground } from "@/components/settingsPlayground/store";

export default function SettingsPlaygroundScreen() {
  const { styles } = useStyles();
  const { screen: id } = useLocalSearchParams<{ screen: string }>();
  const screen = screenById(String(id));
  const { values, choiceStyle, setValue } = usePlayground();

  if (!screen) {
    return <Text>No settings screen called {String(id)}.</Text>;
  }

  return (
    <>
      <Stack.Screen options={{ title: screen.title }} />
      <ScrollView
        contentContainerStyle={styles.container}
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
      >
        <ChoiceStyleSwitch />
        {screen.groups.map((group, i) => (
          <View key={group.title ?? i} style={styles.group}>
            {!!group.title && <Text category="h3">{group.title}</Text>}
            {group.settings
              .filter((s) => !s.when || s.when(values))
              .map((s) => (
                <SettingControl
                  key={s.id}
                  setting={s}
                  values={values}
                  choiceStyle={choiceStyle}
                  onChange={setValue}
                />
              ))}
          </View>
        ))}
      </ScrollView>
    </>
  );
}

// baseSize × 4 between rows (OneRM's settings screens), × 6 between groups.
const useStyles = () =>
  useThemedStyle(
    useCallback(
      (t) =>
        StyleSheet.create({
          container: {
            paddingHorizontal: t.size.baseSize * 4,
            paddingTop: t.size.baseSize * 2,
            paddingBottom: t.size.baseSize * 20,
            rowGap: t.size.baseSize * 6,
          },
          group: {
            rowGap: t.size.baseSize * 4,
          },
        }),
      []
    )
  );
