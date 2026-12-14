import { useCallback, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import {
  OptionCard,
  OptionCardGroup,
  Text,
  useThemedStyle,
} from "atlas-design-system";

const GOALS = [
  { value: "strength", label: "Strength", description: "Heavy sets, long rests" },
  { value: "size", label: "Size", description: "Moderate weight, more volume" },
  { value: "endurance", label: "Endurance", description: "Light sets, short rests" },
  {
    value: "power",
    label: "Power",
    description: "Coming soon",
    disabled: true,
  },
];

const DAYS = [
  { value: "mon", label: "Monday" },
  { value: "wed", label: "Wednesday" },
  { value: "fri", label: "Friday" },
  { value: "sun", label: "Sunday", disabled: true },
];

export default function OptionCardGallery() {
  const { styles } = useStyles();
  const [goal, setGoal] = useState("strength");
  const [days, setDays] = useState<string[]>(["mon", "fri"]);
  const [single, setSingle] = useState(false);

  return (
    <ScrollView
      testID="option-gallery"
      contentContainerStyle={styles.container}
    >
      <View style={styles.section}>
        <Text category="h3">Radio group with descriptions</Text>
        <Text testID="option-goal-value" contrast="low">
          {`Goal: ${goal}`}
        </Text>
        <OptionCardGroup
          testID="option-goal"
          options={GOALS}
          value={goal}
          onChange={setGoal}
        />
      </View>
      <View style={styles.section}>
        <Text category="h3">Checkbox group</Text>
        <Text testID="option-days-value" contrast="low">
          {`Days: ${days.join(", ") || "none"}`}
        </Text>
        <OptionCardGroup
          testID="option-days"
          variant="checkbox"
          options={DAYS}
          values={days}
          onChange={setDays}
        />
      </View>
      <View style={styles.section}>
        <Text category="h3">Single cards</Text>
        <OptionCard
          testID="option-single"
          label="Toggle me"
          selected={single}
          onPress={() => setSingle((v) => !v)}
        />
        <OptionCard label="Disabled, selected" selected disabled />
        <OptionCard
          variant="checkbox"
          label="Disabled checkbox"
          selected={false}
          disabled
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
            rowGap: t.size.baseSize * 6,
            padding: t.size.baseSize * 4,
            paddingBottom: t.size.baseSize * 12,
          },
          section: { rowGap: t.size.baseSize * 2 },
        }),
      []
    )
  );
