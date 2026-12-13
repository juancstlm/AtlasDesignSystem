import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import {
  KeyboardTypeOptions,
  StyleSheet,
  View,
  TextInput as RNTextInput,
  TextInputProps as RNTextInputProps,
  Pressable,
  StyleProp,
  ViewStyle,
  TextStyle,
} from "react-native";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { MenuItemDescription } from "../MenuItemDescription";
import { Text } from "../Text";
import { useThemedStyle } from "../../hooks";
import { FieldError } from "../FieldError/FieldError";
import { useInputFieldAnimatedBorder } from "../../hooks/useInputFieldAnimatedBorder";
import {
  DEFAULT_TIMING_CONFIG,
  LABEL_INTERPOLATION_OUTPUT_RANGE,
  LABEL_INTERPOLATION_RANGE,
  ANIMATED_VALUE_TRANSLATE_Y_MULTIPLIER,
} from "../../constants/animations";
import { useInputFieldFontSizeInterpolationOutputRange } from "../../hooks/useInputFieldFontSizeInterpolationOutputRange";
import { useFieldTextGrowth } from "../../hooks/useFieldTextGrowth";
import { FIELD_HEIGHT_MULTIPLIER } from "../../constants";
import { FieldTextGrowth } from "../../utils";

const getLabelStyle = (
  disabled: boolean,
  error: boolean,
  style: { default: TextStyle; error: TextStyle; disabled: TextStyle }
) => {
  if (disabled) {
    return style.disabled;
  } else if (error) {
    return style.error;
  }

  return style.default;
};

const getTextInputStyle = (
  disabled: boolean,
  error: boolean,
  style: { default: TextStyle; error: TextStyle; disabled: TextStyle }
) => {
  if (disabled) {
    return style.disabled;
  } else if (error) {
    return style.error;
  }

  return style.default;
};

export type TextInputHandle = {
  focus: () => void;
  blur: () => void;
};

export type TextInputProps = {
  disabled?: boolean;
  testId?: string;
  caption?: string;
  keyboardType?: KeyboardTypeOptions;
  onBlur?: (text: string) => void;
  /**
   * Called when the field takes the focus. Use it rather than `onFocus`: an
   * `onFocus` prop replaces the field's own handler, so the focus border never
   * shows.
   */
  onFieldFocus?: () => void;
  /**
   * The border's colour while the field has the focus, in place of the theme's
   * `border`. An error's border still wins.
   */
  focusBorderColor?: string;
  value: string;
  label: string;
  containerStyle?: StyleProp<ViewStyle>;
  error?: string;
  multiline?: boolean;
  numberOfLines?: number;
} & Omit<RNTextInputProps, "onBlur">;

const TextInput = forwardRef(
  (
    {
      caption,
      keyboardType,
      onChangeText,
      testId,
      value,
      label,
      onBlur,
      onFieldFocus,
      focusBorderColor,
      containerStyle,
      disabled = false,
      error,
      multiline,
      numberOfLines,
      ...rest
    }: TextInputProps,
    ref
  ) => {
    const growth = useFieldTextGrowth();
    const { styles, theme } = useStyles(
      disabled,
      !!error,
      !!multiline,
      growth
    );
    // A multiline field grows in proportion; its label sits at the top and
    // keeps its offsets.
    const labelOutputRange = multiline
      ? LABEL_INTERPOLATION_OUTPUT_RANGE
      : growth.labelOutputRange;
    const valueTranslateY = multiline
      ? ANIMATED_VALUE_TRANSLATE_Y_MULTIPLIER
      : growth.valueTranslateY;

    const inputRef = useRef<React.ComponentRef<typeof RNTextInput>>(null);

    useImperativeHandle(ref, () => ({
      focus: () => {
        inputRef?.current?.focus();
      },
      blur: () => {
        inputRef?.current?.blur();
      },
    }));

    const focusedBorderColor =
      focusBorderColor ?? styles.itemContainerFocused.borderColor;

    const animatedValue = useSharedValue(0);
    const isInitialMount = useRef(true);
    const { animatedBorderStyle, setBorderColor } = useInputFieldAnimatedBorder(
      styles.itemContainer.borderColor
    );

    useEffect(() => {
      if (isInitialMount.current) {
        isInitialMount.current = false;
        animatedValue.value = value ? 1 : 0;
      }
      // The label follows `value` whether or not the field has the focus: an
      // app keypad changes `value` without a text change from the input.
      if (!isInitialMount.current) {
        animatedValue.value = withTiming(value ? 1 : 0, DEFAULT_TIMING_CONFIG);
      }
    }, [value]);

    const labelFontSizeInterpolationOutputRange =
      useInputFieldFontSizeInterpolationOutputRange();

    const animatedLabelStyles = useAnimatedStyle(() => {
      return {
        transform: [
          {
            translateY: interpolate(
              animatedValue.value,
              LABEL_INTERPOLATION_RANGE,
              labelOutputRange
            ),
          },
        ],
        fontSize: interpolate(
          animatedValue.value,
          LABEL_INTERPOLATION_RANGE,
          labelFontSizeInterpolationOutputRange
        ),
      };
    });

    const animatedInputStyles = useAnimatedStyle(() => {
      return {
        flex: 1,
        transform: [
          {
            translateY: animatedValue.value * valueTranslateY,
          },
        ],
      };
    });

    useEffect(() => {
      if (inputRef.current?.isFocused()) {
        setBorderColor(
          error
            ? styles.itemContainerError.borderColor
            : focusedBorderColor
        );
      } else {
        startBlurAnimation();
      }
    }, [error]);

    const handleOnChangeText = (text: string) => {
      if (text.length === 0) {
        animatedValue.value = withTiming(0, DEFAULT_TIMING_CONFIG);
      }
      onChangeText?.(text);
      if (value || animatedValue.value === 1) {
        return;
      }
      animatedValue.value = withTiming(1, DEFAULT_TIMING_CONFIG);
    };

    const startBlurAnimation = () => {
      setBorderColor(
        error
          ? `${styles.itemContainerError.borderColor}40`
          : styles.itemContainer.borderColor
      );
      if (!value) {
        animatedValue.value = withTiming(0, DEFAULT_TIMING_CONFIG);
      }
    };

    // RN 0.86 retyped `onBlur` to a BlurEvent, which no longer carries `text`.
    // The input is fully controlled, so `value` is the equivalent source.
    const handleOnBlur: RNTextInputProps["onBlur"] = () => {
      onBlur?.(value);
      startBlurAnimation();
    };

    const onFocus = () => {
      setBorderColor(
        error
          ? styles.itemContainerError.borderColor
          : focusedBorderColor
      );
      onFieldFocus?.();
    };

    return (
      <View style={styles.container}>
        <Pressable
          onPress={() => {
            inputRef?.current?.focus();
          }}
          style={styles.pressable}
          disabled={disabled}
        >
          <Animated.View
            style={[styles.itemContainer, animatedBorderStyle, containerStyle]}
          >
            <View style={styles.labelContainer}>
              <Animated.Text style={[styles.label, animatedLabelStyles]}>
                {label}
              </Animated.Text>
            </View>
            <Animated.View style={animatedInputStyles}>
              {disabled ? (
                <Text style={styles.text}>{value}</Text>
              ) : (
                <RNTextInput
                  ref={inputRef}
                  testID={testId}
                  value={value}
                  style={styles.textInput}
                  numberOfLines={numberOfLines}
                  multiline={multiline}
                  keyboardType={keyboardType}
                  onChangeText={handleOnChangeText}
                  maxLength={40}
                  returnKeyType="done"
                  onBlur={handleOnBlur}
                  onFocus={onFocus}
                  keyboardAppearance={theme.keyboardAppearance}
                  {...rest}
                />
              )}
            </Animated.View>
          </Animated.View>
        </Pressable>
        {!!error && <FieldError error={error} />}
        {!!caption && <MenuItemDescription description={caption} />}
      </View>
    );
  }
);

export default TextInput;

TextInput.displayName = "TextInput";

const useStyles = (
  disabled: boolean,
  error: boolean,
  multiline: boolean,
  growth: FieldTextGrowth
) =>
  useThemedStyle(
    useCallback(
      (theme) =>
        StyleSheet.create({
          container: {
            width: "100%",
            flexShrink: 0.5,
          },
          pressable: {
            flexGrow: 2,
            flexShrink: 1,
          },
          textInput: {
            paddingHorizontal: theme.size.baseSize * 2,
            height: multiline ? "95%" : "auto",
            ...theme.typography.p1,
            ...getTextInputStyle(disabled, error, {
              disabled: {
                color: theme.colors.foregroundLowContrast,
              },
              error: {
                color: theme.colors.foregroundNegative,
              },
              default: {
                color: theme.colors.foregroundLowContrast,
              },
            }),
          },
          text: {
            ...theme.typography.p1,
            paddingVertical: theme.size.baseSize * 1,
            marginTop: theme.size.baseSize,
            paddingHorizontal: theme.size.baseSize * 2,
            color: theme.colors.foregroundLowContrast,
            ...getTextInputStyle(disabled, error, {
              disabled: {
                color: theme.colors.foregroundLowContrast,
              },
              error: {
                color: theme.colors.foregroundNegative,
              },
              default: {
                color: theme.colors.foregroundLowContrast,
              },
            }),
          },
          itemContainer: {
            borderWidth: theme.borderWidth,
            backgroundColor: theme.colors.backgroundOnPrimary,
            height: multiline
              ? (theme.size.baseSize * FIELD_HEIGHT_MULTIPLIER + growth.height) *
                2.5
              : theme.size.baseSize * FIELD_HEIGHT_MULTIPLIER + growth.height,
            borderRadius: theme.borderRadius,
            minHeight: theme.size.baseSize * 8,
            flexDirection: "row",
            alignItems: "center",
            borderColor: `${theme.colors.border}00`,
          },
          itemContainerFocused: {
            borderColor: theme.colors.border,
          },
          itemContainerError: {
            borderColor: theme.colors.foregroundNegative,
          },
          labelContainer: {
            left: theme.size.baseSize * 2,
            top: multiline
              ? theme.size.baseSize * 1
              : theme.size.baseSize * 2.5 + growth.labelTop,
            position: "absolute",
            pointerEvents: "none",
          },
          label: getLabelStyle(disabled, error, {
            default: {
              color: theme.colors.foregroundHighContrast,
              ...theme.typography.p1,
            },
            disabled: {
              color: theme.colors.foregroundLowContrast,
              ...theme.typography.p1,
            },
            error: {
              color: theme.colors.foregroundNegative,
              ...theme.typography.p1,
            },
          }),
          descriptionContainer: {
            marginHorizontal: theme.size.baseSize * 4,
            marginBottom: theme.size.baseSize * 2,
          },
        }),
      [disabled, error, multiline, growth]
    )
  );
