import { StyleProp, ViewStyle } from "react-native";

/** `radio`: one choice from the group. `checkbox`: any number of them. */
export type OptionCardVariant = "radio" | "checkbox";

export type OptionCardProps = {
  label: string;
  /** A low-contrast line under the label. */
  description?: string;
  selected: boolean;
  onPress?: () => void;
  /** Default `radio`. */
  variant?: OptionCardVariant;
  disabled?: boolean;
  testID?: string;
  containerStyle?: StyleProp<ViewStyle>;
  /**
   * Drawn in place of the label and description (a swatch, a pill). The label
   * still names the option for VoiceOver.
   */
  children?: React.ReactNode;
};

export type OptionCardGroupOption<T> = {
  value: T;
  label: string;
  description?: string;
  disabled?: boolean;
};

type OptionCardGroupBaseProps<T> = {
  options: OptionCardGroupOption<T>[];
  /** Each card gets `${testID}-${index}`. */
  testID?: string;
  containerStyle?: StyleProp<ViewStyle>;
};

/** Single choice: `value` is the selected option's value. */
export type OptionCardGroupRadioProps<T> = OptionCardGroupBaseProps<T> & {
  variant?: "radio";
  value?: T;
  onChange: (value: T) => void;
};

/** Multiple choice: a press adds the option's value to `values` or removes it. */
export type OptionCardGroupCheckboxProps<T> = OptionCardGroupBaseProps<T> & {
  variant: "checkbox";
  values: T[];
  onChange: (values: T[]) => void;
};

export type OptionCardGroupProps<T> =
  | OptionCardGroupRadioProps<T>
  | OptionCardGroupCheckboxProps<T>;
