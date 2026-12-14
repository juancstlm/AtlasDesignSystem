import { StyleProp, ViewStyle } from "react-native";

/**
 * `primary`: the main action, on the theme's accent.
 * `secondary`: another action (Cancel, Back, Not now) on the control fill.
 * `destructive`: an action that deletes, a red label on the control fill.
 * `plain`: text only, in the accent colour.
 */
export type ButtonAppearance = "primary" | "secondary" | "destructive" | "plain";

/** `regular` for page and sheet actions, `small` inline (beside a title). */
export type ButtonSize = "regular" | "small";

export interface ButtonProps {
  text: string;
  onPress?: () => void;
  /** Default `primary`. */
  appearance?: ButtonAppearance;
  /** Default `regular`. */
  size?: ButtonSize;
  disabled?: boolean;
  /** Shows a spinner in place of the label; the button can't be pressed. */
  loading?: boolean;
  testID?: string;
  /**
   * Outer style. The button stretches to its parent's width in a column;
   * give two buttons `{ flex: 1 }` here to share a row.
   */
  containerStyle?: StyleProp<ViewStyle>;
  /** Defaults to `text`. */
  accessibilityLabel?: string;
}
