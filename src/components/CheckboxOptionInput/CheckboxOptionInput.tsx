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

export type CheckboxOptionInputProps<T> = {
  caption?: string;
  label: string;
  options: Option<T>[];
  /** Called by the sheet's Save button with the checked values. */
  onChange: (newValues: T[]) => void;
  /**
   * Draws an option in the sheet instead of its card. `option.selected` is
   * the unsaved state; `onPress(option)` toggles it (Save still saves it).
   */
  renderOption?: (
    option: Option<T>,
    onPress: (option: Option<T>) => void
  ) => React.ReactNode;
  renderValues?: (option?: Option<T>[]) => React.ReactNode;
  containerStyle?: StyleProp<ViewStyle>;
  placeholder?: string;
  /** On the sheet; its cards get `${testID}-options-${index}`. */
  testID?: string;
};

/**
 * A label and the saved options; a tap opens a sheet of checkbox cards with
 * Cancel / Save at the bottom.
 */
function CheckboxOptionInput<T>({
  caption,
  label,
  options = [],
  onChange,
  renderOption,
  renderValues,
  containerStyle = {},
  placeholder = "No Option selected",
  testID,
}: CheckboxOptionInputProps<T>) {
  const styles = useStyles().styles;
  const [sheetOpen, setSheetOpen] = React.useState(false);
  const [draft, setDraft] = useOptionsDraft(options, sheetOpen);

  const selectedOptions = useMemo(() => {
    if (!options) return [];
    return options.filter((v) => v.selected);
  }, [options]);

  return (
    <>
      <View style={[styles.container, containerStyle]}>
        <Text>{label}</Text>
        <TouchableOpacity
          onPress={() => setSheetOpen(true)}
          style={styles.valueDisplayContainer}
        >
          {!renderValues && selectedOptions.length === 0 && (
            <Text contrast="low">{placeholder}</Text>
          )}
          {!renderValues && selectedOptions.length > 0 && (
            <Text>{selectedOptions.map((v) => v.label).join(", ")}</Text>
          )}
          {renderValues && renderValues(selectedOptions)}
          <Chevron direction={sheetOpen ? "up" : "down"} />
        </TouchableOpacity>
        {!!caption && <MenuItemDescription description={caption} />}
      </View>
      <Sheet
        testID={testID}
        title={label}
        open={sheetOpen}
        setOpen={setSheetOpen}
        onSave={() => onChange(draft)}
      >
        <PickerOptions
          multiple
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

export default CheckboxOptionInput;
