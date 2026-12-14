/**
 * Draws one playground setting. The kind of value decides the control:
 *
 * - toggle: a switch row.
 * - choice: by the page's choice style. `today` is how OneRM draws that
 *   setting now (picker, segmented, radio options or a link row with the
 *   value); the other styles draw every choice the same way. Segments take
 *   2-4 options short enough to fit (`fitsSegments`); anything else falls
 *   back to the picker, and a note says so.
 * - multi: checkbox option cards.
 * - number: a field, or a link row showing the value (OneRM's exercise page).
 * - duration: OneRM's rest row (the time, opens an editor).
 * - link: a row that opens another page, its preview under it.
 *
 * Explanations: the setting's own sentence, plus the picked option's sentence
 * when it has one. Radio options show every option's sentence on its card.
 */
import { useCallback } from "react";
import { StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import {
  MenuItemDescription,
  OptionCardGroup,
  SegmentedControl,
  SelectInput,
  SwitchToggle,
  Text,
  TextInput,
  useThemedStyle,
} from "atlas-design-system";

import {
  LinkRow,
  RestRow,
  RowValue,
} from "@/components/settingsMock/oneRMRows";

import { ChoiceSetting, Setting, Values } from "./model";
import { ChoiceStyle } from "./store";

/**
 * The longest label a segment holds on a phone, by the number of segments
 * (2-4). Past that, or past four options, a choice can't be segments.
 */
const SEGMENT_MAX_LABEL: Record<number, number> = { 2: 18, 3: 11, 4: 8 };

export const fitsSegments = (s: ChoiceSetting) => {
  const max = SEGMENT_MAX_LABEL[s.options.length];
  return !!max && s.options.every((o) => o.label.length <= max);
};

type Props = {
  setting: Setting;
  values: Values;
  choiceStyle: ChoiceStyle;
  onChange: (id: string, value: Values[string]) => void;
};

export default function SettingControl({
  setting,
  values,
  choiceStyle,
  onChange,
}: Props) {
  const { styles } = useStyles();
  const router = useRouter();
  const unit = String(values["appearance.unit"] ?? "lb");
  const fmt = (text?: string) => text?.replaceAll("{unit}", unit);
  const label = fmt(setting.label) ?? "";
  const value = values[setting.id];
  const noop = () => {};

  switch (setting.kind) {
    case "toggle":
      return (
        <SwitchToggle
          label={label}
          caption={fmt(setting.explanation)}
          value={value === true}
          onChange={(v) => onChange(setting.id, v)}
        />
      );

    case "number":
      return setting.today === "link" ? (
        <LinkRow
          label={label}
          caption={fmt(setting.explanation)}
          value={<RowValue value={`${value} ${unit}`} note={setting.note} />}
          onPress={noop}
        />
      ) : (
        <TextInput
          label={label}
          caption={fmt(setting.explanation)}
          value={String(value ?? "")}
          onChangeText={(t) => onChange(setting.id, t)}
          keyboardType="decimal-pad"
        />
      );

    case "duration": {
      const seconds = Number(value);
      return (
        <RestRow
          label={label}
          seconds={seconds}
          caption={fmt(setting.explanation)}
          onPress={noop}
        />
      );
    }

    case "link":
      return (
        <LinkRow
          label={label}
          caption={fmt(setting.preview ?? setting.explanation)}
          onPress={
            setting.opens
              ? () =>
                  router.push({
                    pathname: "/settingsPlaygroundScreen",
                    params: { screen: setting.opens },
                  })
              : noop
          }
        />
      );

    case "multi": {
      const picked = Array.isArray(value) ? value : [];
      return (
        <View>
          <Text style={styles.groupLabel}>{label}</Text>
          <OptionCardGroup
            variant="checkbox"
            options={setting.options.map((o) => ({
              value: o.value,
              label: fmt(o.label) ?? o.label,
              description: fmt(o.explanation),
            }))}
            values={picked}
            onChange={(v) => onChange(setting.id, v)}
          />
          {!!setting.explanation && (
            <MenuItemDescription description={fmt(setting.explanation)!} />
          )}
        </View>
      );
    }

    case "choice": {
      const current = String(value);
      const picked = setting.options.find((o) => o.value === current);
      const caption = [setting.explanation, picked?.explanation]
        .filter(Boolean)
        .join(" ");
      const wanted = choiceStyle === "today" ? setting.today : choiceStyle;
      const segmentsFit = fitsSegments(setting);
      const style = wanted === "segmented" && !segmentsFit ? "picker" : wanted;
      const fellBack = wanted === "segmented" && !segmentsFit;
      const set = (v: string) => onChange(setting.id, v);

      let control: React.ReactNode;
      if (style === "link") {
        control = (
          <LinkRow
            label={label}
            value={<RowValue value={picked?.label ?? current} />}
            onPress={noop}
          />
        );
      } else if (style === "segmented") {
        control = (
          <SegmentedControl
            label={label}
            caption={fmt(caption) || undefined}
            options={setting.options.map((o) => ({
              value: o.value,
              label: fmt(o.label) ?? o.label,
            }))}
            value={current}
            onChange={set}
          />
        );
      } else if (style === "radio") {
        control = (
          <View>
            <Text style={styles.groupLabel}>{label}</Text>
            <OptionCardGroup
              options={setting.options.map((o) => ({
                value: o.value,
                label: fmt(o.label) ?? o.label,
                description: fmt(o.explanation),
              }))}
              value={current}
              onChange={set}
            />
            {!!setting.explanation && (
              <MenuItemDescription description={fmt(setting.explanation)!} />
            )}
          </View>
        );
      } else {
        control = (
          <SelectInput
            label={label}
            caption={fmt(caption) || undefined}
            options={setting.options.map((o) => ({
              value: o.value,
              label: fmt(o.label) ?? o.label,
              description: fmt(o.explanation),
              selected: o.value === current,
            }))}
            onChange={(o) => set(o.value)}
          />
        );
      }
      return fellBack ? (
        <View>
          {control}
          <Text category="p3" status="warning" style={styles.note}>
            Too many or too long options for segments: drawn as a picker.
          </Text>
        </View>
      ) : (
        control
      );
    }
  }
}

const useStyles = () =>
  useThemedStyle(
    useCallback(
      (t) =>
        StyleSheet.create({
          groupLabel: {
            marginBottom: t.size.baseSize * 2,
          },
          note: {
            marginTop: t.size.baseSize,
          },
        }),
      []
    )
  );
