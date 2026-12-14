import { ScrollView, View, StyleSheet } from "react-native";
import { useThemedStyle, OptionCard } from "atlas-design-system";
import { useCallback, useState } from "react";

import CustomItem from "@/components/CustomView";

/**
 * Single checkbox options on their own, as `OptionCard variant="checkbox"`
 * draws them (the same option the Checkbox picker sheet lists).
 * `CheckboxOptionItem` is deprecated in favour of this.
 */
export default function CheckboxOptionGallery() {
  const styles = useStyles().styles;

  const [checked, setChecked] = useState<string[]>(["blue"]);
  const toggle = (value: string) =>
    setChecked((current) =>
      current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value]
    );

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.section}>
        <OptionCard
          variant="checkbox"
          label="Blue"
          selected={checked.includes("blue")}
          onPress={() => toggle("blue")}
        />
        <OptionCard
          variant="checkbox"
          label="Red"
          description="With a subtitle"
          selected={checked.includes("red")}
          onPress={() => toggle("red")}
        />
        <OptionCard
          variant="checkbox"
          label="Salmon"
          selected={checked.includes("salmon")}
          onPress={() => toggle("salmon")}
          disabled
        />
        <OptionCard
          variant="checkbox"
          label="Green"
          selected={checked.includes("green")}
          onPress={() => toggle("green")}
        >
          <CustomItem color="green" />
        </OptionCard>
      </View>
    </ScrollView>
  );
}

const useStyles = () =>
  useThemedStyle(
    useCallback(
      (t) =>
        StyleSheet.create({
          section: {
            rowGap: t.size.baseSize * 2,
          },
          container: {
            rowGap: t.size.baseSize * 4,
            paddingVertical: t.size.baseSize * 4,
            paddingHorizontal: t.size.baseSize * 4,
          },
        }),
      []
    )
  );
