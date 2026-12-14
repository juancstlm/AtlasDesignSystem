/**
 * Settings playground, first page: the settings screens it rebuilds, and the
 * switch for how choices are drawn. See `components/settingsPlayground`.
 */
import { useCallback } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import {
  Button,
  NavigationListRow,
  Text,
  useThemedStyle,
} from "atlas-design-system";

import { useFilledNavigationRowStyle } from "@/components/settingsMock/oneRMRows";
import ChoiceStyleSwitch from "@/components/settingsPlayground/ChoiceStyleSwitch";
import { SCREENS } from "@/components/settingsPlayground/model";
import { usePlayground } from "@/components/settingsPlayground/store";

export default function SettingsPlayground() {
  const { styles } = useStyles();
  const router = useRouter();
  const filledRow = useFilledNavigationRowStyle();
  const { reset } = usePlayground();

  return (
    <ScrollView
      contentContainerStyle={styles.container}
      contentInsetAdjustmentBehavior="automatic"
    >
      <Text category="p2" contrast="low">
        A workout app&apos;s settings screens, to try how each kind of setting
        is picked, changed and explained. Values last until the app closes;
        nothing is saved.
      </Text>
      <ChoiceStyleSwitch withCaption />
      <Text category="h2">Screens</Text>
      <View style={styles.rows}>
        {SCREENS.map((screen) => (
          <NavigationListRow
            key={screen.id}
            defaultPadding={false}
            containerStyle={filledRow}
            label={screen.title}
            caption={screen.summary}
            onPress={() =>
              router.push({
                pathname: "/settingsPlaygroundScreen",
                params: { screen: screen.id },
              })
            }
          />
        ))}
      </View>
      <Button appearance="plain" text="Reset values" onPress={reset} />
    </ScrollView>
  );
}

const useStyles = () =>
  useThemedStyle(
    useCallback(
      (t) =>
        StyleSheet.create({
          container: {
            paddingHorizontal: t.size.baseSize * 4,
            paddingTop: t.size.baseSize * 2,
            paddingBottom: t.size.baseSize * 20,
            rowGap: t.size.baseSize * 4,
          },
          rows: {
            rowGap: t.size.baseSize * 2,
          },
        }),
      []
    )
  );
