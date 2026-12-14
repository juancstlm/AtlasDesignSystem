/**
 * OneRM's own settings rows, copied into the example for the settings mock.
 * They are not part of Atlas. OneRM builds them by hand to look like
 * `SwitchToggle`'s row (Atlas doesn't export that box), so they show where
 * OneRM has to patch around the design system today.
 *
 * Sources: OneRM `components/RestRow/LinkRow.tsx`, `RestRow.tsx`,
 * `components/SectionHeader/SectionHeader.tsx` and `components/RowItem/styles.ts`
 * (the filled `NavigationListRow` on the Settings tab). Keep them in step with OneRM
 * until the settings spike replaces them.
 */
import { ReactNode, useCallback } from "react";
import {
  StyleProp,
  StyleSheet,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";
import Ionicons from "@react-native-vector-icons/ionicons/static";
import {
  MenuItemDescription,
  Text,
  useTheme,
  useThemedStyle,
} from "atlas-design-system";

/** Atlas fields are this many `baseSize`s tall (OneRM's copy of it). */
const FIELD_HEIGHT_MULTIPLIER = 10;
/** OneRM's pressed opacity for these rows. */
const PRESSED_OPACITY = 0.6;

type LinkRowProps = {
  label: string;
  /** Under the row, like a switch row's caption. */
  caption?: string;
  /** Drawn at the right, before the chevron. */
  value?: ReactNode;
  disabled?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
  onPress: () => void;
};

/**
 * OneRM's `filledNavigationRowStyle`: the `containerStyle` that turns Atlas's
 * flat NavigationListRow into a filled row (used with `defaultPadding={false}`).
 */
export const useFilledNavigationRowStyle = () => useStyles().styles.filledRow;

/** OneRM's LinkRow: a switch row's box with a value and a chevron. */
export function LinkRow({
  label,
  caption,
  value,
  disabled = false,
  containerStyle,
  onPress,
}: LinkRowProps) {
  const { styles } = useStyles();
  const theme = useTheme();
  const chevronColor = disabled
    ? theme.colors.foregroundLowContrast
    : theme.colors.foregroundHighContrast;
  return (
    <View style={containerStyle}>
      <TouchableOpacity
        style={styles.row}
        onPress={onPress}
        disabled={disabled}
        activeOpacity={PRESSED_OPACITY}
        accessibilityRole="button"
        accessibilityLabel={label}
      >
        <Text
          contrast={disabled ? "low" : undefined}
          numberOfLines={2}
          style={styles.label}
        >
          {label}
        </Text>
        {value}
        <Ionicons
          name="chevron-forward-outline"
          size={theme.size.baseSize * 3.6}
          color={chevronColor}
        />
      </TouchableOpacity>
      {!!caption && <MenuItemDescription description={caption} />}
    </View>
  );
}

/** OneRM's value text in a LinkRow ("5 lb", "Default 5 lb"). */
export function RowValue({ value, note }: { value: string; note?: string }) {
  const { styles } = useStyles();
  return (
    <View style={styles.value}>
      {!!note && (
        <Text category="p2" contrast="low">
          {note}
        </Text>
      )}
      <Text status="informative" style={styles.valueText}>
        {value}
      </Text>
    </View>
  );
}

/** OneRM's RestRow: a LinkRow whose value is the rest time. */
export function RestRow({
  label,
  seconds,
  isDefault,
  caption,
  onPress,
}: {
  label: string;
  seconds: number;
  isDefault?: boolean;
  caption?: string;
  onPress: () => void;
}) {
  const time = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  return (
    <LinkRow
      label={label}
      caption={caption}
      onPress={onPress}
      value={<RowValue value={time} note={isDefault ? "Default" : undefined} />}
    />
  );
}

/** OneRM's SectionHeader on the exercise page: plain p1 text. */
export function SectionHeader({ headerText }: { headerText: string }) {
  const { styles } = useStyles();
  return (
    <View style={styles.sectionHeader}>
      <Text>{headerText}</Text>
    </View>
  );
}

const useStyles = () =>
  useThemedStyle(
    useCallback(
      (t) =>
        StyleSheet.create({
          row: {
            flexDirection: "row",
            alignItems: "center",
            columnGap: t.size.baseSize * 2,
            height: t.size.baseSize * FIELD_HEIGHT_MULTIPLIER,
            paddingHorizontal: t.size.baseSize * 2,
            borderRadius: t.borderRadius,
            borderWidth: t.borderWidth,
            borderColor: t.colors.backgroundOnPrimary,
            backgroundColor: t.colors.backgroundOnPrimary,
          },
          label: {
            flex: 1,
            flexShrink: 1,
          },
          value: {
            flexDirection: "row",
            alignItems: "baseline",
            columnGap: t.size.baseSize,
          },
          valueText: {
            fontWeight: "700",
          },
          filledRow: {
            backgroundColor: t.colors.backgroundOnPrimary,
            borderRadius: t.borderRadius,
            paddingLeft: t.size.baseSize * 2,
            paddingRight: t.size.baseSize * 3,
            minHeight: t.size.baseSize * 10,
            alignItems: "center",
          },
          sectionHeader: {
            marginBottom: t.size.baseSize,
            marginTop: t.size.baseSize * 2,
          },
        }),
      []
    )
  );
