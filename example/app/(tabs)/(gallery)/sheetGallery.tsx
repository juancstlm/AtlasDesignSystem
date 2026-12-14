import { useCallback, useState } from "react";
import { ScrollView, StyleSheet, TextInput, View } from "react-native";
import {
  NavigationListRow,
  OptionCardGroup,
  PillButton,
  PillButtonAppearance,
  Sheet,
  Text,
  useTheme,
  useThemedStyle,
} from "atlas-design-system";

/**
 * The "Personal details" screen from the sheet spike, on the real Sheet,
 * PillButton and OptionCard. Each row opens a Sheet that edits a draft: Save
 * commits it, Cancel / swipe / backdrop / Android back discard it.
 */

type SheetKey =
  | "name"
  | "stress"
  | "experience"
  | "weight"
  | "long"
  | "fixed";

const STRESS = [
  { value: "low", label: "Low" },
  { value: "moderate", label: "Moderate" },
  { value: "high", label: "High" },
];

const EXPERIENCE = [
  {
    value: "new",
    label: "Just started",
    description: "Training less than 12 months",
  },
  {
    value: "mid",
    label: "Intermediate",
    description: "Training 1 to 3 years",
  },
  {
    value: "adv",
    label: "Advanced",
    description: "Training over 3 years consistently",
  },
];

// Taller than the screen: the list scrolls with the title and footer pinned.
const LONG = Array.from({ length: 14 }, (_, i) => ({
  value: `o${i + 1}`,
  label: `Option ${i + 1}`,
}));

const UNITS = [
  { value: "lb", label: "Pounds", description: "lb" },
  { value: "kg", label: "Kilograms", description: "kg" },
];

const WEIGHT_START = 150;

const labelOf = (list: { value: string; label: string }[], value?: string) =>
  list.find((o) => o.value === value)?.label ?? "Not set";

/** Cancel beside a filled Save, sharing the row. */
function Actions({
  id,
  onCancel,
  onSave,
  saveDisabled,
  cancelAppearance = "plain",
}: {
  id: string;
  onCancel: () => void;
  onSave: () => void;
  saveDisabled?: boolean;
  cancelAppearance?: PillButtonAppearance;
}) {
  const { styles } = useStyles();
  return (
    <View style={styles.actions}>
      <PillButton
        testID={`${id}-cancel`}
        appearance={cancelAppearance}
        text="Cancel"
        onPress={onCancel}
        containerStyle={styles.grow}
      />
      <PillButton
        testID={`${id}-save`}
        text="Save"
        disabled={saveDisabled}
        onPress={onSave}
        containerStyle={styles.grow}
      />
    </View>
  );
}

/** − value + in a bordered well, from small quiet PillButtons. */
function Stepper({
  value,
  onChange,
  unit,
}: {
  value: number | undefined;
  onChange: (value: number) => void;
  unit: string;
}) {
  const { styles } = useStyles();
  return (
    <View style={styles.well}>
      <PillButton
        testID="weight-minus"
        appearance="quiet"
        size="small"
        text="−"
        accessibilityLabel="Decrease"
        onPress={() => onChange(Math.max(0, (value ?? WEIGHT_START + 1) - 1))}
      />
      <Text testID="weight-value" category="h1xl">
        {value === undefined ? "–" : `${value} ${unit}`}
      </Text>
      <PillButton
        testID="weight-plus"
        appearance="quiet"
        size="small"
        text="+"
        accessibilityLabel="Increase"
        onPress={() => onChange((value ?? WEIGHT_START - 1) + 1)}
      />
    </View>
  );
}

export default function SheetGallery() {
  const { styles } = useStyles();
  const theme = useTheme();
  const [open, setOpen] = useState<SheetKey | null>(null);

  const [name, setName] = useState("Lifter");
  const [draftName, setDraftName] = useState(name);
  const [stress, setStress] = useState("low");
  const [draftStress, setDraftStress] = useState(stress);
  const [experience, setExperience] = useState("adv");
  const [draftExperience, setDraftExperience] = useState(experience);
  const [weight, setWeight] = useState<number | undefined>(undefined);
  const [draftWeight, setDraftWeight] = useState<number | undefined>();
  const [long, setLong] = useState("o1");
  const [draftLong, setDraftLong] = useState(long);
  const [unit, setUnit] = useState("lb");
  const [draftUnit, setDraftUnit] = useState(unit);

  const close = () => setOpen(null);
  // Swipe, backdrop and Android back call setOpen(false): the draft is
  // simply dropped, and the next open starts from the saved value again.
  const setOpenFor = (key: SheetKey) => (value: boolean) =>
    setOpen(value ? key : null);

  return (
    <ScrollView
      testID="sheet-gallery"
      contentContainerStyle={styles.container}
      // A Sheet is a React child of this ScrollView: without this the first
      // tap inside the sheet while the keyboard is up only hides the keyboard.
      keyboardShouldPersistTaps="handled"
    >
      <NavigationListRow
        label="Name"
        caption={name}
        onPress={() => {
          setDraftName(name);
          setOpen("name");
        }}
      />
      <NavigationListRow
        label="Stress level"
        caption={labelOf(STRESS, stress)}
        onPress={() => {
          setDraftStress(stress);
          setOpen("stress");
        }}
      />
      <NavigationListRow
        label="Experience"
        caption={labelOf(EXPERIENCE, experience)}
        onPress={() => {
          setDraftExperience(experience);
          setOpen("experience");
        }}
      />
      <NavigationListRow
        label="Weight"
        caption={weight === undefined ? "Not set" : `${weight} lb`}
        onPress={() => {
          setDraftWeight(weight);
          setOpen("weight");
        }}
      />
      <NavigationListRow
        label="Long list"
        caption={labelOf(LONG, long)}
        onPress={() => {
          setDraftLong(long);
          setOpen("long");
        }}
      />
      <NavigationListRow
        label="Fixed detent"
        caption={labelOf(UNITS, unit)}
        onPress={() => {
          setDraftUnit(unit);
          setOpen("fixed");
        }}
      />
      {Array.from({ length: 8 }, (_, i) => (
        <NavigationListRow
          key={i}
          label={`Filler row ${i + 1}`}
          caption="Shows through the glass"
        />
      ))}

      <Sheet
        testID="sheet-name"
        open={open === "name"}
        setOpen={setOpenFor("name")}
        title="Update your name"
        footer={
          <Actions
            id="name"
            cancelAppearance="quiet"
            onCancel={close}
            saveDisabled={!draftName.trim()}
            onSave={() => {
              setName(draftName.trim());
              close();
            }}
          />
        }
      >
        <TextInput
          testID="name-field"
          autoFocus
          value={draftName}
          onChangeText={setDraftName}
          keyboardAppearance={theme.keyboardAppearance}
          selectionColor={theme.colors.primary}
          placeholder="Your name"
          placeholderTextColor={theme.colors.foregroundLowContrast}
          textAlign="center"
          returnKeyType="done"
          style={styles.bigField}
        />
      </Sheet>

      <Sheet
        testID="sheet-stress"
        open={open === "stress"}
        setOpen={setOpenFor("stress")}
        title="What's your stress level?"
        footer={
          <Actions
            id="stress"
            onCancel={close}
            onSave={() => {
              setStress(draftStress);
              close();
            }}
          />
        }
      >
        <OptionCardGroup
          testID="stress-options"
          options={STRESS}
          value={draftStress}
          onChange={setDraftStress}
        />
      </Sheet>

      <Sheet
        testID="sheet-experience"
        open={open === "experience"}
        setOpen={setOpenFor("experience")}
        title="How long have you been training?"
        subtitle="Your volume adapts to your experience"
        footer={
          <Actions
            id="experience"
            onCancel={close}
            onSave={() => {
              setExperience(draftExperience);
              close();
            }}
          />
        }
      >
        <OptionCardGroup
          testID="experience-options"
          options={EXPERIENCE}
          value={draftExperience}
          onChange={setDraftExperience}
        />
      </Sheet>

      <Sheet
        testID="sheet-weight"
        open={open === "weight"}
        setOpen={setOpenFor("weight")}
        title="What's your weight?"
        footer={
          <Actions
            id="weight"
            onCancel={close}
            saveDisabled={draftWeight === undefined}
            onSave={() => {
              setWeight(draftWeight);
              close();
            }}
          />
        }
      >
        <Stepper value={draftWeight} onChange={setDraftWeight} unit="lb" />
      </Sheet>

      <Sheet
        testID="sheet-long"
        open={open === "long"}
        setOpen={setOpenFor("long")}
        title="Pick one"
        footer={
          <Actions
            id="long"
            onCancel={close}
            onSave={() => {
              setLong(draftLong);
              close();
            }}
          />
        }
      >
        <OptionCardGroup
          testID="long-options"
          options={LONG}
          value={draftLong}
          onChange={setDraftLong}
        />
      </Sheet>

      <Sheet
        testID="sheet-fixed"
        open={open === "fixed"}
        setOpen={setOpenFor("fixed")}
        detents={[0.5]}
        title="Units"
        subtitle="A fixed half-height detent"
        footer={
          <Actions
            id="fixed"
            onCancel={close}
            onSave={() => {
              setUnit(draftUnit);
              close();
            }}
          />
        }
      >
        <OptionCardGroup
          testID="fixed-options"
          options={UNITS}
          value={draftUnit}
          onChange={setDraftUnit}
        />
      </Sheet>
    </ScrollView>
  );
}

const useStyles = () =>
  useThemedStyle(
    useCallback(
      (t) =>
        StyleSheet.create({
          container: { paddingVertical: t.size.baseSize * 4 },
          actions: { flexDirection: "row", gap: t.size.baseSize * 4 },
          grow: { flex: 1 },
          well: {
            minHeight: t.size.baseSize * 18,
            borderRadius: t.borderRadius * 3,
            borderWidth: t.borderWidth / 2,
            // The same grey edge as an unselected OptionCard (plan D12).
            borderColor: t.colors.border,
            paddingHorizontal: t.size.baseSize * 3,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          },
          bigField: {
            ...t.typography.h1xl,
            color: t.colors.foregroundHighContrast,
            paddingVertical: t.size.baseSize * 4,
          },
        }),
      []
    )
  );
