import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  StyleProp,
  StyleSheet,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { Sheet } from "../Sheet";
import { MenuItemDescription } from "../MenuItemDescription";
import { Text } from "../Text";
import { useThemedStyle } from "../../hooks";
import { useInputFieldAnimatedBorder } from "../../hooks/useInputFieldAnimatedBorder";
import { Chevron } from "../Chevron";
import {
  DEFAULT_TIMING_CONFIG,
  LABEL_INTERPOLATION_RANGE,
} from "../../constants/animations";
import { useInputFieldFontSizeInterpolationOutputRange } from "../../hooks/useInputFieldFontSizeInterpolationOutputRange";
import { useFieldTextGrowth } from "../../hooks/useFieldTextGrowth";
import { FIELD_HEIGHT_MULTIPLIER } from "../../constants";
import { PickerOptions, useOptionsDraft } from "../OptionCard/PickerOptions";

import { Option } from "./types";

export type SelectInputProps<T> = {
  caption?: string;
  label: string;
  options: Option<T>[];
  /** Called by the sheet's Save button with the picked option. */
  onChange: (newValue: Option<T>) => void;
  error?: string;
  /**
   * Draws an option in the sheet instead of its card. `option.selected` is
   * the unsaved pick; `onPress(option)` picks it (Save still saves it).
   */
  renderOption?: (
    option: Option<T>,
    onPress: (option: Option<T>) => void
  ) => React.ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
  /** On the sheet; its cards get `${testID}-options-${index}`. */
  testID?: string;
};

function SelectInput<T>({
  caption,
  label,
  options = [],
  onChange,
  error,
  renderOption,
  containerStyle,
  testID,
}: SelectInputProps<T>) {
  const growth = useFieldTextGrowth();
  const styles = useStyles(growth.height).styles;

  const value = useMemo(() => {
    return options.find((v) => v.selected);
  }, [options]);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [draft, setDraft] = useOptionsDraft(options, sheetOpen);
  const isInitialMount = useRef(true);

  const animatedValue = useSharedValue(0);
  const { animatedBorderStyle, setBorderColor } = useInputFieldAnimatedBorder(
    styles.itemContainer.borderColor
  );

  useEffect(() => {
    if (error) {
      setBorderColor(styles.itemContainerError.borderColor);
      return;
    }
    setBorderColor(
      sheetOpen
        ? styles.itemContainerFocused.borderColor
        : styles.itemContainer.borderColor
    );
  }, [
    error,
    sheetOpen,
    styles.itemContainerFocused.borderColor,
    styles.itemContainer.borderColor,
  ]);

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

  const labelFontSizeInterpolationOutputRange =
    useInputFieldFontSizeInterpolationOutputRange();

  const animatedLabelStyles = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateY: interpolate(
            animatedValue.value,
            LABEL_INTERPOLATION_RANGE,
            growth.labelOutputRange,
            Extrapolation.CLAMP
          ),
        },
      ],
      fontSize: interpolate(
        animatedValue.value,
        LABEL_INTERPOLATION_RANGE,
        labelFontSizeInterpolationOutputRange,
        Extrapolation.CLAMP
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

  const handleSave = () => {
    const picked = options.find((o) => o.value === draft[0]);
    if (picked) {
      onChange(picked);
    }
  };

  return (
    <View style={containerStyle}>
      <TouchableOpacity onPress={() => setSheetOpen(true)}>
        <Animated.View style={[styles.itemContainer, animatedBorderStyle]}>
          <View style={styles.labelContainer}>
            <Animated.Text style={[styles.label, animatedLabelStyles]}>
              {label}
            </Animated.Text>
          </View>
          <Animated.View style={animatedValueStyle}>
            {!!value && (
              <Text contrast="low" style={styles.value}>
                {value.label}
              </Text>
            )}
          </Animated.View>
          <Chevron direction={sheetOpen ? "up" : "down"} />
        </Animated.View>
      </TouchableOpacity>
      {!!caption && <MenuItemDescription description={caption} />}
      <Sheet
        testID={testID}
        open={sheetOpen}
        setOpen={setSheetOpen}
        title={label}
        onSave={handleSave}
      >
        <PickerOptions
          options={options}
          draft={draft}
          setDraft={setDraft}
          renderOption={renderOption}
          testID={testID ? `${testID}-options` : undefined}
        />
      </Sheet>
    </View>
  );
}

const useStyles = (growthHeight: number) =>
  useThemedStyle(
    useCallback(
      (theme) =>
        StyleSheet.create({
          chevron: {
            paddingRight: theme.size.baseSize * 2,
            color: theme.colors.foreground,
          },
          itemContainer: {
            borderWidth: theme.borderWidth,
            borderColor: theme.colors.backgroundOnPrimary,
            backgroundColor: theme.colors.backgroundOnPrimary,
            borderRadius: theme.borderRadius,
            minHeight: theme.size.baseSize * FIELD_HEIGHT_MULTIPLIER,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            height: theme.size.baseSize * FIELD_HEIGHT_MULTIPLIER + growthHeight,
          },
          itemContainerFocused: {
            borderColor: theme.colors.border,
          },
          itemContainerError: {
            borderColor: theme.colors.foregroundNegative,
          },
          labelContainer: {
            left: theme.size.baseSize * 2,
            position: "absolute",
            pointerEvents: "none",
          },
          label: {
            color: theme.colors.foregroundHighContrast,
            ...theme.typography.p1,
          },
          descriptionContainer: {
            marginHorizontal: theme.size.baseSize * 4,
            marginBottom: theme.size.baseSize * 2,
          },
          value: {
            paddingHorizontal: theme.size.baseSize * 2,
          },
        }),
      [growthHeight]
    )
  );

export default SelectInput;
