import { useCallback, useEffect, useRef, useState } from "react";
import {
  LayoutChangeEvent,
  Pressable,
  StyleSheet,
  View,
} from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { useThemedStyle } from "../../hooks";
import { FieldError } from "../FieldError/FieldError";
import { MenuItemDescription } from "../MenuItemDescription";
import { Text } from "../Text";

import {
  segmentLabelCategory,
  segmentLabelContrast,
  SegmentedControlSize,
  SegmentedControlWidth,
  segmentStyle,
} from "./segmentStyle";

export type { SegmentedControlSize, SegmentedControlWidth };

export type SegmentedControlOption<Value> = {
  value: Value;
  label: string;
  testID?: string;
  /** What picking the option shows, read out after its name. */
  accessibilityHint?: string;
};

export type SegmentedControlProps<Value> = {
  /** Two to four options, drawn left to right. */
  options: readonly SegmentedControlOption<Value>[];
  /** The option drawn as selected. */
  value: Value;
  /** Called with the pressed option's value (also when it is already selected). */
  onChange: (value: Value) => void;
  /**
   * `large` (default): `baseSize` × 9 (45 pt), a form field or a sheet's main choice.
   * `small`: `baseSize` × 7 (35 pt), a switch beside a title or in a tight row.
   */
  size?: SegmentedControlSize;
  /**
   * `fill` (default): as wide as its container, the options sharing the width equally.
   * `fit`: as wide as its labels.
   */
  width?: SegmentedControlWidth;
  /** A form field's label, on its own line above the options. */
  label?: string;
  /** A form field's help text, under the options. */
  caption?: string;
  /** A form field's error, under the options. */
  error?: string;
  /** Shrinks a label that is wider than its segment instead of cutting it (narrow controls, long values). */
  fitLabels?: boolean;
  /** The group's name; the label when there is one. */
  accessibilityLabel?: string;
  /** The track's layout. */
  onLayout?: (event: LayoutChangeEvent) => void;
  /**
   * What the control sits on. `page` (default): the track takes
   * `backgroundOnPrimary`. `card`: on a `backgroundOnPrimary` card the track
   * takes `backgroundPrimary` instead, so it still shows.
   */
  surface?: "page" | "card";
};

/** How far a `fitLabels` label shrinks before it is cut. */
const MINIMUM_LABEL_SCALE = 0.7;

/** A small control is 35 pt tall: the slop brings its touch area to 45 pt. */
const SMALL_HIT_SLOP = 5;

/** The thumb's slide from one option to the next. */
export const THUMB_SLIDE = {
  duration: 220,
  easing: Easing.bezier(0.25, 0.1, 0.25, 1),
};

type Frame = { x: number; width: number };

/**
 * Options side by side on a filled track, the selected one on
 * `backgroundControl`, which slides along the track from the old choice to the
 * new one. For a setting's value and a view switch alike, in two sizes.
 */
function SegmentedControl<Value>({
  options,
  value,
  onChange,
  size = "large",
  width = "fill",
  label,
  caption,
  error,
  fitLabels,
  accessibilityLabel,
  onLayout,
  surface = "page",
}: SegmentedControlProps<Value>) {
  const { styles } = useStyles(size);
  const fill = width === "fill";
  const selectedIndex = options.findIndex((option) => option.value === value);

  // Each option's place on the track. Until the selected one is measured it
  // carries the fill itself; from then on the thumb does, so a change of
  // choice slides.
  const frames = useRef<(Frame | undefined)[]>([]);
  const [measured, setMeasured] = useState(false);
  const thumbX = useSharedValue(0);
  const thumbWidth = useSharedValue(0);

  // A change of choice slides the thumb to the new option.
  const shownIndex = useRef(selectedIndex);
  useEffect(() => {
    if (selectedIndex === shownIndex.current) return;
    shownIndex.current = selectedIndex;
    const frame = frames.current[selectedIndex];
    if (!frame) return;
    thumbX.value = withTiming(frame.x, THUMB_SLIDE);
    thumbWidth.value = withTiming(frame.width, THUMB_SLIDE);
  }, [selectedIndex, thumbX, thumbWidth]);

  const handleSegmentLayout = (index: number) => (event: LayoutChangeEvent) => {
    const { x, width: segmentWidth } = event.nativeEvent.layout;
    frames.current[index] = { x, width: segmentWidth };
    // A new size (rotation, a longer label) moves the thumb at once: only a
    // change of choice slides.
    if (index === selectedIndex) {
      thumbX.value = x;
      thumbWidth.value = segmentWidth;
      setMeasured(true);
    }
  };

  const thumbStyle = useAnimatedStyle(() => ({
    left: thumbX.value,
    width: thumbWidth.value,
  }));
  const showThumb = measured && selectedIndex >= 0;

  const track = (
    <View
      style={[styles.track, surface === "card" && styles.trackOnCard]}
      accessibilityRole="tablist"
      accessibilityLabel={accessibilityLabel ?? label}
      onLayout={onLayout}
    >
      {showThumb && (
        <Animated.View
          testID="segment-thumb"
          pointerEvents="none"
          style={[styles.thumb, thumbStyle]}
        />
      )}
      {options.map((option, index) => {
        const selected = index === selectedIndex;
        const labelText = (isSelected: boolean) => (
          <Text
            category={segmentLabelCategory(size)}
            contrast={segmentLabelContrast(isSelected)}
            style={isSelected && styles.selectedLabel}
            numberOfLines={1}
            adjustsFontSizeToFit={fitLabels}
            minimumFontScale={fitLabels ? MINIMUM_LABEL_SCALE : undefined}
          >
            {option.label}
          </Text>
        );
        return (
          <Pressable
            key={String(option.value)}
            testID={option.testID}
            accessibilityRole="tab"
            // Named by its label alone: a fit option also holds an invisible copy of it.
            accessibilityLabel={option.label}
            accessibilityState={{ selected }}
            accessibilityHint={option.accessibilityHint}
            onPress={() => onChange(option.value)}
            onLayout={handleSegmentLayout(index)}
            hitSlop={size === "small" ? SMALL_HIT_SLOP : undefined}
            style={[
              styles.segment,
              fill && styles.fillSegment,
              selected && !showThumb && styles.selectedSegment,
            ]}
          >
            {fill ? (
              labelText(selected)
            ) : (
              // As wide as its label at whichever weight is wider, selected or
              // not, so a change of choice never changes the control's width
              // (and moves what sits beside it). Both weights are measured
              // because a theme's selected weight can be the lighter one.
              <View>
                <Text
                  category={segmentLabelCategory(size)}
                  style={[styles.selectedLabel, styles.widthHolder]}
                  numberOfLines={1}
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                >
                  {option.label}
                </Text>
                <Text
                  category={segmentLabelCategory(size)}
                  style={[styles.widthHolder, styles.flatHolder]}
                  numberOfLines={1}
                  accessibilityElementsHidden
                  importantForAccessibility="no-hide-descendants"
                >
                  {option.label}
                </Text>
                <View style={styles.fitLabel}>{labelText(selected)}</View>
              </View>
            )}
          </Pressable>
        );
      })}
    </View>
  );

  if (!label && !caption && !error) {
    return track;
  }
  return (
    <View>
      {!!label && (
        <Text numberOfLines={1} style={styles.label}>
          {label}
        </Text>
      )}
      {track}
      {!!error && <FieldError error={error} />}
      {!!caption && <MenuItemDescription description={caption} />}
    </View>
  );
}

export default SegmentedControl;

const useStyles = (size: SegmentedControlSize) =>
  useThemedStyle(
    useCallback(
      (theme) => {
        const look = segmentStyle(theme, size);
        return StyleSheet.create({
          track: look.track,
          trackOnCard: { backgroundColor: theme.colors.backgroundPrimary },
          segment: look.segment,
          fillSegment: look.fillSegment,
          selectedSegment: look.selectedSegment,
          selectedLabel: look.selectedLabel,
          // The selected option's fill, sliding under the labels: as tall as
          // an option, inside the padding.
          thumb: {
            position: "absolute",
            top: look.track.padding,
            bottom: look.track.padding,
            borderRadius: look.segment.borderRadius,
            ...look.selectedSegment,
          },
          // A fit option's invisible bold label, which sets its width; the
          // shown label is centred over it. Hidden by opacity, not a
          // transparent colour: Android drew a `color: 'transparent'` copy in
          // black, beside the shown label.
          widthHolder: { opacity: 0 },
          // The unselected weight's copy: counts for width only.
          flatHolder: { maxHeight: 0, overflow: "hidden" },
          // The shown label is centred over the holders with the option's side
          // padding to spare, so a label measured a fraction wider than its
          // holder (Android rounds the holder to whole pixels) isn't cut.
          fitLabel: {
            position: "absolute",
            top: 0,
            right: -look.segment.paddingHorizontal,
            bottom: 0,
            left: -look.segment.paddingHorizontal,
            alignItems: "center",
            justifyContent: "center",
          },
          label: { marginBottom: theme.size.baseSize },
        });
      },
      [size]
    )
  );
