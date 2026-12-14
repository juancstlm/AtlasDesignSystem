import React, { useCallback, useEffect, useState, useRef } from "react";
import DateTimePicker, {
  DateTimePickerAndroid,
  IOSNativeProps,
  AndroidNativeProps,
} from "@react-native-community/datetimepicker";
import {
  Platform,
  View,
  TouchableOpacity,
  StyleSheet,
  StyleProp,
  ViewStyle,
} from "react-native";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import IonIcons from "@react-native-vector-icons/ionicons/static";
import moment from "moment";

import { Sheet } from "../Sheet";
import { Text } from "../Text";
import { MenuItemDescription } from "../MenuItemDescription";
import { useThemedStyle } from "../../hooks";
import { PillButton } from "../PillButton";
import { useInputFieldAnimatedBorder } from "../../hooks/useInputFieldAnimatedBorder";
import { FieldError } from "../FieldError/FieldError";
import {
  LABEL_INTERPOLATION_RANGE,
  DEFAULT_TIMING_CONFIG,
} from "../../constants/animations";
import { FIELD_HEIGHT_MULTIPLIER } from "../../constants";
import { useInputFieldFontSizeInterpolationOutputRange } from "../../hooks/useInputFieldFontSizeInterpolationOutputRange";
import { useFieldTextGrowth } from "../../hooks/useFieldTextGrowth";

export type DateTimeInputProps = {
  label: string;
  caption?: string;
  value: Date;
  onChange?: (date: Date) => void;
  onSave?: (date: Date) => void;
  disabled?: boolean;
  testID?: string;
  containerStyle?: StyleProp<ViewStyle>;
  mode?: IOSNativeProps["mode"] | AndroidNativeProps["mode"];
  error?: string;
  display?: IOSNativeProps["display"] | AndroidNativeProps["display"];
};

const getFormat = (mode?: DateTimeInputProps["mode"]) => {
  switch (mode) {
    case "date": {
      return "MMM D, YYYY";
    }
    case "time": {
      return "h:mm A";
    }
    case "datetime":
    default: {
      return "MMM D, YYYY  h:mm A";
    }
  }
};

// Android's dialog has only a date and a time picker.
const androidMode = (mode: DateTimeInputProps["mode"]): "date" | "time" =>
  mode === "time" || mode === "countdown" ? "time" : "date";

const DateTimeInput = ({
  value,
  onChange,
  testID,
  containerStyle,
  label,
  caption,
  mode = "date",
  error,
  disabled = false,
  onSave,
}: DateTimeInputProps) => {
  const growth = useFieldTextGrowth();
  const { styles, theme } = useStyles(disabled, growth.height);
  const [dateSheetOpen, setDateSheetOpen] = useState(false);
  const [date, setDate] = useState(value);
  const isInitialMount = useRef(true);

  useEffect(() => {
    if (dateSheetOpen) {
      return;
    }

    setDate(value);
  }, [dateSheetOpen, value]);

  const isAndroid = Platform.OS === "android";

  const openPicker = () => {
    if (isAndroid) {
      // Android's picker is a system dialog, not an inline view: inside the
      // native sheet it opened under the sheet's scrim and couldn't be used.
      // The dialog's OK saves; its Cancel changes nothing.
      DateTimePickerAndroid.open({
        value,
        mode: androidMode(mode),
        display: "spinner",
        onChange: (event, newDate) => {
          if (event.type !== "set" || !newDate) {
            return;
          }
          onChange?.(newDate);
          onSave?.(newDate);
        },
      });
      return;
    }
    setDateSheetOpen(true);
  };

  const animatedValue = useSharedValue(0);
  const { animatedBorderStyle, setBorderColor } = useInputFieldAnimatedBorder(
    styles.itemContainer.borderColor
  );

  useEffect(() => {
    if (isInitialMount.current) {
      // skip animation on initial mount we already have the value
      isInitialMount.current = false;
      animatedValue.value = value ? 1 : 0;
      return;
    } else {
      // After initial mount, animate the value changes
      animatedValue.value = withTiming(value ? 1 : 0, DEFAULT_TIMING_CONFIG);
    }
  }, [value]);

  useEffect(() => {
    if (error) {
      setBorderColor(styles.itemContainerError.borderColor);
      return;
    }
    setBorderColor(
      dateSheetOpen
        ? styles.itemContainerFocused.borderColor
        : styles.itemContainer.borderColor
    );
  }, [error, dateSheetOpen]);

  const labelFontSizeInterpolationOutputRange =
    useInputFieldFontSizeInterpolationOutputRange();

  const animatedLabelStyles = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateY: interpolate(
            animatedValue.value,
            LABEL_INTERPOLATION_RANGE,
            growth.labelOutputRange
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

  const animatedValueStyle = useAnimatedStyle(() => {
    return {
      flex: 1,
      transform: [
        {
          translateY: animatedValue.value * growth.valueTranslateY,
        },
      ],
    };
  });

  return (
    <>
      <View testID={testID} style={[styles.container, containerStyle]}>
        <TouchableOpacity onPress={openPicker} disabled={disabled}>
          <Animated.View style={[styles.itemContainer, animatedBorderStyle]}>
            <View style={styles.labelContainer}>
              <Animated.Text style={[styles.label, animatedLabelStyles]}>
                {label}
              </Animated.Text>
            </View>
            <Animated.View style={animatedValueStyle}>
              <Text contrast="low" style={styles.value}>
                {moment(value).format(getFormat(mode)).toString()}
              </Text>
            </Animated.View>
            <IonIcons
              color={
                !disabled
                  ? theme.colors.foreground
                  : theme.colors.foregroundLowContrast
              }
              name={mode === "time" ? "time-outline" : "calendar-outline"}
              size={20}
            />
          </Animated.View>
        </TouchableOpacity>
        {!!error && <FieldError error={error} />}
        {!!caption && <MenuItemDescription description={caption} />}
      </View>
      {!isAndroid && (
        <Sheet
          disableScroll
          title={label}
          open={dateSheetOpen}
          setOpen={setDateSheetOpen}
          footer={
            <PillButton
              text="Save"
              onPress={() => {
                onSave?.(date);
                setDateSheetOpen(false);
              }}
            />
          }
        >
          <View style={styles.pickerContainer}>
            <DateTimePicker
              value={date}
              style={styles.datePicker}
              mode={mode}
              themeVariant={theme.isDarkTheme ? "dark" : "light"}
              display="spinner"
              onChange={(_, newDate) => {
                if (!newDate) {
                  return;
                }
                setDate(newDate);
                onChange?.(newDate);
              }}
            />
          </View>
        </Sheet>
      )}
    </>
  );
};

export default DateTimeInput;

const useStyles = (disabled: boolean, growthHeight: number) =>
  useThemedStyle(
    useCallback(
      (t) =>
        StyleSheet.create({
          container: {},
          pickerContainer: {
            justifyContent: "center",
            alignItems: "center",
            height: t.size.baseSize * 40,
          },
          datePicker: {
            flex: 1,
          },
          itemContainer: {
            backgroundColor: t.colors.backgroundOnPrimary,
            borderRadius: t.borderRadius,
            paddingHorizontal: t.size.baseSize * 2,
            minHeight: t.size.baseSize * FIELD_HEIGHT_MULTIPLIER,
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            borderColor: t.colors.backgroundOnPrimary,
            borderWidth: t.borderWidth,
            height: t.size.baseSize * FIELD_HEIGHT_MULTIPLIER + growthHeight,
          },
          itemContainerError: {
            borderColor: t.colors.foregroundNegative,
          },
          itemContainerFocused: {
            borderColor: t.colors.border,
          },
          labelContainer: {
            left: t.size.baseSize * 2,
            position: "absolute",
            pointerEvents: "none",
          },
          label: {
            color: !disabled
              ? t.colors.foregroundHighContrast
              : t.colors.foregroundLowContrast,
            ...t.typography.p1,
          },
          value: {
            paddingHorizontal: t.size.baseSize * 0,
          },
        }),
      [disabled, growthHeight]
    )
  );
