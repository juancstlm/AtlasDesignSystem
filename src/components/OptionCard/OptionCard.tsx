import React, { useCallback } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import IonIcons from "@react-native-vector-icons/ionicons/static";

import { useThemedStyle } from "../../hooks";
import { Text } from "../Text";

import { OptionCardProps } from "./types";

/**
 * A bordered card for one choice: label (and an optional description) on the
 * left, a radio ring or a checkbox on the right. The border and the label
 * light up when selected. `OptionCardGroup` lays out a list of them.
 */
const OptionCard = ({
  label,
  description,
  selected,
  onPress,
  variant = "radio",
  disabled = false,
  testID,
  containerStyle,
  children,
}: OptionCardProps) => {
  const { styles, theme } = useStyles();
  const isRadio = variant === "radio";

  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole={isRadio ? "radio" : "checkbox"}
      accessibilityLabel={description ? `${label}, ${description}` : label}
      accessibilityState={
        isRadio ? { selected, disabled } : { checked: selected, disabled }
      }
      style={[styles.card, selected && styles.cardSelected, containerStyle]}
    >
      <View style={styles.text}>
        {children ?? (
          <>
            <Text
              category="h3"
              style={selected ? styles.labelSelected : styles.label}
            >
              {label}
            </Text>
            {!!description && (
              <Text category="p1" contrast="low">
                {description}
              </Text>
            )}
          </>
        )}
      </View>
      <View
        testID={testID ? `${testID}-indicator` : undefined}
        style={[
          isRadio ? styles.ring : styles.box,
          disabled && !selected && styles.indicatorDisabled,
          selected && styles.indicatorSelected,
          selected && !isRadio && styles.boxSelected,
        ]}
      >
        {selected && isRadio && (
          <View
            testID={testID ? `${testID}-dot` : undefined}
            style={styles.dot}
          />
        )}
        {selected && !isRadio && (
          <IonIcons
            testID={testID ? `${testID}-check` : undefined}
            name="checkmark"
            size={theme.size.baseSize * 3}
            color={theme.colors.backgroundPrimary}
          />
        )}
      </View>
    </Pressable>
  );
};

export default OptionCard;

// Theme tokens only (plan D6). The card takes the theme's `borderRadius` as
// is, like Button and TextInput. The ring, dot and box are drawn the way
// RadioOptionItem and CheckboxOptionItem draw theirs: sizes from `baseSize`,
// the ring and dot round at half their own size.
const useStyles = () =>
  useThemedStyle(
    useCallback(
      (t) =>
        StyleSheet.create({
          card: {
            minHeight: t.size.baseSize * 11,
            borderRadius: t.borderRadius,
            borderWidth: t.borderWidth / 2,
            // Grey, so an unselected card still shows its edge on a black or glass sheet.
            borderColor: t.colors.border,
            paddingVertical: t.size.baseSize * 3,
            paddingHorizontal: t.size.baseSize * 4,
            flexDirection: "row",
            alignItems: "center",
            gap: t.size.baseSize * 2,
          },
          cardSelected: {
            borderColor: t.colors.primary,
          },
          text: {
            flex: 1,
          },
          label: {
            color: t.colors.foregroundLowContrast,
          },
          labelSelected: {
            color: t.colors.foregroundHighContrast,
          },
          ring: {
            width: t.size.baseSize * 4,
            height: t.size.baseSize * 4,
            borderRadius: t.size.baseSize * 2,
            borderWidth: t.borderWidth,
            borderColor: t.colors.foregroundLowContrast,
            alignItems: "center",
            justifyContent: "center",
          },
          box: {
            width: t.size.baseSize * 4,
            height: t.size.baseSize * 4,
            borderRadius: t.size.baseSize,
            borderWidth: t.borderWidth,
            borderColor: t.colors.foregroundLowContrast,
            alignItems: "center",
            justifyContent: "center",
          },
          indicatorDisabled: {
            borderColor: t.colors.backgroundOnPrimary,
          },
          indicatorSelected: {
            borderColor: t.colors.primary,
          },
          boxSelected: {
            backgroundColor: t.colors.primary,
          },
          dot: {
            width: t.size.baseSize * 2,
            height: t.size.baseSize * 2,
            borderRadius: t.size.baseSize,
            backgroundColor: t.colors.primary,
          },
        }),
      []
    )
  );
