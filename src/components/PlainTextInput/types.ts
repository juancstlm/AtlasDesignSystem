import { StyleProp, TextInputProps, ViewStyle } from "react-native";

/** `center` for a name, `left` for notes. */
export type PlainTextInputAlign = "center" | "left";

/**
 * Props the component sets itself, so a caller can't pass them through:
 * the look comes from the theme.
 */
type OwnedTextInputProps =
  | "style"
  | "placeholderTextColor"
  | "selectionColor"
  | "cursorColor"
  | "textAlign";

export type PlainTextInputProps = Omit<
  TextInputProps,
  | OwnedTextInputProps
  | "value"
  | "onChangeText"
  | "accessibilityLabel"
  | "placeholder"
  | "multiline"
  | "testID"
> & {
  value: string;
  onChangeText: (text: string) => void;
  /** Required: the field has no visible label. */
  accessibilityLabel: string;
  /** Shown dimmed while `value` is empty, e.g. the previous name. */
  placeholder?: string;
  /**
   * A message under the text in the theme's error colour. Screen readers
   * hear it as the field's hint.
   */
  error?: string;
  /** Aligns the text and the error message. Default `center`. */
  align?: PlainTextInputAlign;
  /** Default `false`. A multiline field grows with its text. */
  multiline?: boolean;
  /** Set on the inner TextInput; the error message gets `${testID}-error`. */
  testID?: string;
  /** Style of the outer view that holds the field and its error message. */
  containerStyle?: StyleProp<ViewStyle>;
};
