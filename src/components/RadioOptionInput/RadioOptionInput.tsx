import React, { useCallback, useMemo } from "react";
import {
  StyleProp,
  StyleSheet,
  TouchableOpacity,
  View,
  ViewStyle,
} from "react-native";

import { useThemedStyle } from "../../hooks";
import { Option } from "../SelectInput/types";
import { Sheet } from "../Sheet";
import { Text } from "../Text";
import { Chevron } from "../Chevron";
import { MenuItemDescription } from "../MenuItemDescription";
import { PickerOptions, useOptionsDraft } from "../OptionCard/PickerOptions";

export type RadioOptionInputProps<T> = {
  caption?: string;
  label: string;
  options: Option<T>[];
  /** Called by the sheet's Save button with the picked option. */
  onChange: (newValue: Option<T>) => void;
  /**
   * Draws an option in the sheet instead of its card. `option.selected` is
   * the unsaved pick; `onPress(option)` picks it (Save still saves it).
   */
  renderOption?: (
    option: Option<T>,
    onPress: (option: Option<T>) => void
  ) => React.ReactNode;
  renderValue?: (option?: Option<T>) => React.ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
  /** On the sheet; its cards get `${testID}-options-${index}`. */
  testID?: string;
};

/**
 * A label and the saved option; a tap opens a sheet of radio cards with
 * Cancel / Save at the bottom.
 */
export function RadioOptionInput<T>({
  caption,
  label,
  options = [],
  onChange,
  renderOption,
  renderValue,
  containerStyle = {},
  testID,
}: RadioOptionInputProps<T>) {
  const styles = useStyles().styles;
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [draft, setDraft] = useOptionsDraft(options, sheetOpen);

  const value = useMemo(() => {
    return options.find((v) => v.selected);
  }, [options]);

  const handleSave = () => {
    const picked = options.find((o) => o.value === draft[0]);
    if (picked) {
      onChange(picked);
    }
  };

  return (
    <>
      <View style={[styles.container, containerStyle]}>
        <Text>{label}</Text>
        <TouchableOpacity
          onPress={() => setSheetOpen(true)}
          style={styles.valueDisplayContainer}
        >
          {!renderValue && <Text>{value?.label}</Text>}
          {renderValue && renderValue(value)}
          <Chevron direction={sheetOpen ? "up" : "down"} />
        </TouchableOpacity>
        {!!caption && <MenuItemDescription description={caption} />}
      </View>
      <Sheet
        testID={testID}
        title={label}
        open={sheetOpen}
        setOpen={setSheetOpen}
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
    </>
  );
}

const useStyles = () =>
  useThemedStyle(
    useCallback(
      (t) =>
        StyleSheet.create({
          container: {},
          valueDisplayContainer: {
            marginTop: t.size.baseSize * 1,
            flexDirection: "row",
            alignItems: "center",
            gap: t.size.baseSize * 2,
          },
        }),
      []
    )
  );

export default RadioOptionInput;
