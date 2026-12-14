import { useThemedStyle, SegmentedControl } from "atlas-design-system";
import React, { useState, useCallback } from "react";
import { ScrollView, View, StyleSheet } from "react-native";

type Unit = "kg" | "lb";
type Plates = "off" | "unlimited" | "limited";
type Timescale = "all" | "day";

export default function SegmentedControlGallery() {
  const styles = useStyles().styles;
  const [unit, setUnit] = useState<Unit>("kg");
  const [plates, setPlates] = useState<Plates>("unlimited");
  const [stat, setStat] = useState(0);
  const [timescale, setTimescale] = useState<Timescale>("all");
  const [sound, setSound] = useState<boolean | null>(null);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <SegmentedControl<Unit>
        label="Weight unit"
        caption="Large (the default) and fill: the options share the width."
        options={[
          { label: "Kilograms", value: "kg" },
          { label: "Pounds", value: "lb" },
        ]}
        value={unit}
        onChange={setUnit}
      />
      <SegmentedControl<Plates>
        label="Plates"
        options={[
          { label: "Off", value: "off" },
          { label: "Unlimited", value: "unlimited" },
          { label: "Limited", value: "limited" },
        ]}
        value={plates}
        onChange={setPlates}
        error={plates === "off" ? "The plate calculator is hidden." : undefined}
      />
      <SegmentedControl<number>
        label="Four options with fitLabels"
        options={[
          { label: "1RM", value: 0 },
          { label: "Volume", value: 1 },
          { label: "Max. Weight", value: 2 },
          { label: "Repetitions", value: 3 },
        ]}
        value={stat}
        onChange={setStat}
        fitLabels
      />
      <View style={styles.row}>
        <SegmentedControl<Timescale>
          size="small"
          width="fit"
          accessibilityLabel="Timescale"
          options={[
            { label: "History", value: "all" },
            { label: "Day", value: "day" },
          ]}
          value={timescale}
          onChange={setTimescale}
        />
      </View>
      <View style={styles.card}>
        <SegmentedControl<boolean | null>
          size="small"
          surface="card"
          label='Small, on a card (surface="card")'
          options={[
            { label: "Default", value: null },
            { label: "Off", value: false },
            { label: "On", value: true },
          ]}
          value={sound}
          onChange={setSound}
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
          container: {
            rowGap: t.size.baseSize * 5,
            paddingVertical: t.size.baseSize * 4,
            paddingHorizontal: t.size.baseSize * 4,
          },
          row: {
            flexDirection: "row",
            justifyContent: "flex-end",
          },
          card: {
            padding: t.size.baseSize * 3,
            borderRadius: t.borderRadius,
            backgroundColor: t.colors.backgroundOnPrimary,
          },
        }),
      []
    )
  );
