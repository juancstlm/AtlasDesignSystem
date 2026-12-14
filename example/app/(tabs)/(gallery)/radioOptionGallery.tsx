import { ScrollView, View, StyleSheet } from "react-native";
import { useThemedStyle, OptionCard } from "atlas-design-system";
import { useCallback, useState } from "react";

import CustomItem from "@/components/CustomView";

/**
 * Single radio options on their own, as `OptionCard` draws them (the same
 * option the picker sheets list). `RadioOptionItem` is deprecated in favour of
 * this.
 */
export default function RadioOptionGallery() {
  const styles = useStyles().styles;

  const [selection, setSelection] = useState("blue");

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.section}>
        <OptionCard
          label="Blue"
          selected={selection === "blue"}
          onPress={() => setSelection("blue")}
        />
        <OptionCard
          label="Red"
          description="With a subtitle"
          selected={selection === "red"}
          onPress={() => setSelection("red")}
        />
        <OptionCard
          label="Salmon"
          selected={selection === "salmon"}
          onPress={() => setSelection("salmon")}
          disabled
        />
        <OptionCard
          label="Green"
          selected={selection === "green"}
          onPress={() => setSelection("green")}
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
