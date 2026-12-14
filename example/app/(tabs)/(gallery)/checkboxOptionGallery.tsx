import { ScrollView, View, StyleSheet } from "react-native";
import { useThemedStyle, CheckboxOptionItem } from "atlas-design-system";
import { useCallback, useState } from "react";

import CustomItem from "@/components/CustomView";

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
        <CheckboxOptionItem
          option={{
            label: "Blue",
            value: "blue",
            selected: checked.includes("blue"),
          }}
          onPress={toggle}
        />
        <CheckboxOptionItem
          option={{
            label: "Red",
            value: "red",
            selected: checked.includes("red"),
            description: "With a subtitle",
          }}
          onPress={toggle}
        />
        <CheckboxOptionItem
          option={{
            label: "Salmon",
            value: "salmon",
            selected: checked.includes("salmon"),
          }}
          onPress={toggle}
          disabled
        />
        <CheckboxOptionItem
          option={{
            label: "Green",
            value: "green",
            selected: checked.includes("green"),
          }}
          onPress={toggle}
          renderItem={({ value }) => <CustomItem color={value} />}
        />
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
