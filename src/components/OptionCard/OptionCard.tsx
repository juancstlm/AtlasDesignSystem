import React, { useCallback, useEffect } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import IonIcons from "@react-native-vector-icons/ionicons/static";

import { useThemedStyle } from "../../hooks";
import { DEFAULT_TIMING_CONFIG } from "../../constants/animations";
import { Text } from "../Text";

import { OptionCardProps } from "./types";

/**
 * A bordered card for one choice: label (and an optional description) on the
 * left, a radio ring or a checkbox on the right. The border and the label
 * light up when selected. `OptionCardGroup` lays out a list of them.
 *
 * Changes of state animate the way the other Atlas controls do (the text
 * field's border, the chevron): `withTiming` with `DEFAULT_TIMING_CONFIG`.
 * Selecting fades the border, label and ring to the accent colours and grows
 * the dot (radio) or fills the box and grows the check (checkbox); disabling
 * fades the whole option. The first render shows its state at once, and
 * Reanimated skips the animation when the system's Reduce Motion is on.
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
  const { colors, typography } = theme;
  const isRadio = variant === "radio";

  // 0 = unselected, 1 = selected; 1 = enabled, OPTION_DISABLED_OPACITY = disabled.
  const progress = useSharedValue(selected ? 1 : 0);
  const fade = useSharedValue(disabled ? OPTION_DISABLED_OPACITY : 1);
  useEffect(() => {
    progress.value = withTiming(selected ? 1 : 0, DEFAULT_TIMING_CONFIG);
  }, [selected, progress]);
  useEffect(() => {
    fade.value = withTiming(
      disabled ? OPTION_DISABLED_OPACITY : 1,
      DEFAULT_TIMING_CONFIG
    );
  }, [disabled, fade]);

  const { border, primary, foregroundLowContrast, foregroundHighContrast } =
    colors;

  // At rest each colour is the token itself; only in between is it a blend.
  const cardStyle = useAnimatedStyle(() => ({
    opacity: fade.value,
    borderColor: blend(progress.value, border, primary),
  }));
  const labelColor = useAnimatedStyle(() => ({
    color: blend(progress.value, foregroundLowContrast, foregroundHighContrast),
  }));
  const indicatorStyle = useAnimatedStyle(() => ({
    borderColor: blend(progress.value, foregroundLowContrast, primary),
  }));
  const markStyle = useAnimatedStyle(() => ({
    opacity: progress.value,
    transform: [{ scale: progress.value }],
  }));
  const boxFillStyle = useAnimatedStyle(() => ({ opacity: progress.value }));

  return (
    <AnimatedPressable
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole={isRadio ? "radio" : "checkbox"}
      accessibilityLabel={description ? `${label}, ${description}` : label}
      accessibilityState={
        isRadio ? { selected, disabled } : { checked: selected, disabled }
      }
      style={[styles.card, cardStyle, containerStyle]}
    >
      <View style={styles.text}>
        {children ?? (
          <>
            <Animated.Text
              style={[
                {
                  fontFamily: typography.h3.fontFamily,
                  fontSize: typography.h3.fontSize,
                  fontWeight: typography.h3.fontWeight,
                  lineHeight: typography.h3.lineHeight,
                },
                labelColor,
              ]}
            >
              {label}
            </Animated.Text>
            {!!description && (
              <Text category="p1" contrast="low">
                {description}
              </Text>
            )}
          </>
        )}
      </View>
      <Animated.View
        testID={testID ? `${testID}-indicator` : undefined}
        style={[isRadio ? styles.ring : styles.box, indicatorStyle]}
      >
        {isRadio ? (
          <Animated.View
            testID={testID ? `${testID}-dot` : undefined}
            style={[styles.dot, markStyle]}
          />
        ) : (
          <>
            <Animated.View
              testID={testID ? `${testID}-fill` : undefined}
              style={[styles.boxFill, boxFillStyle]}
            />
            <Animated.View
              testID={testID ? `${testID}-check-mark` : undefined}
              style={markStyle}
            >
              <IonIcons
                testID={testID ? `${testID}-check` : undefined}
                name="checkmark"
                size={theme.size.baseSize * 3}
                color={colors.backgroundPrimary}
              />
            </Animated.View>
          </>
        )}
      </Animated.View>
    </AnimatedPressable>
  );
};

export default OptionCard;

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

/** Opacity of a disabled option, the same as a disabled Button's. */
export const OPTION_DISABLED_OPACITY = 0.4;

/** `from` at 0, `to` at 1 (the tokens as they are), a blend in between. */
const blend = (value: number, from: string, to: string) => {
  "worklet";
  if (value <= 0) return from;
  if (value >= 1) return to;
  return interpolateColor(value, [0, 1], [from, to]);
};

// Theme tokens only (plan D6). The card takes the theme's `borderRadius` as
// is, like Button and TextInput. The ring, dot and box are drawn the way
// RadioOptionItem and CheckboxOptionItem drew theirs: sizes from `baseSize`,
// the ring and dot round at half their own size. Colours that change with the
// selection live in the animated styles above.
const useStyles = () =>
  useThemedStyle(
    useCallback(
      (t) =>
        StyleSheet.create({
          card: {
            minHeight: t.size.baseSize * 11,
            borderRadius: t.borderRadius,
            borderWidth: t.borderWidth / 2,
            paddingVertical: t.size.baseSize * 3,
            paddingHorizontal: t.size.baseSize * 4,
            flexDirection: "row",
            alignItems: "center",
            gap: t.size.baseSize * 2,
          },
          text: {
            flex: 1,
          },
          ring: {
            width: t.size.baseSize * 4,
            height: t.size.baseSize * 4,
            borderRadius: t.size.baseSize * 2,
            borderWidth: t.borderWidth,
            alignItems: "center",
            justifyContent: "center",
          },
          box: {
            width: t.size.baseSize * 4,
            height: t.size.baseSize * 4,
            borderRadius: t.size.baseSize,
            borderWidth: t.borderWidth,
            alignItems: "center",
            justifyContent: "center",
            overflow: "hidden",
          },
          // Fills the box behind the check; fades in with the selection.
          boxFill: {
            position: "absolute",
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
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
