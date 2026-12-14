import { StyleProp, ViewStyle } from "react-native";

/**
 * `filled`: the main action (high-contrast fill). `quiet`: a secondary action
 * on a subtle fill. `plain`: text only, e.g. Cancel beside a filled Save.
 */
export type PillButtonAppearance = "filled" | "quiet" | "plain";

/** `regular` for sheet footers and full-width actions, `small` inline. */
export type PillButtonSize = "regular" | "small";

export interface PillButtonProps {
  text: string;
  onPress?: () => void;
  /** Default `filled`. */
  appearance?: PillButtonAppearance;
  /** Default `regular`. */
  size?: PillButtonSize;
  disabled?: boolean;
  /** Shows a spinner in place of the label; the button can't be pressed. */
  loading?: boolean;
  testID?: string;
  /**
   * Outer style. The button doesn't stretch on its own: give two buttons
   * `{ flex: 1 }` here to share a row.
   */
  containerStyle?: StyleProp<ViewStyle>;
  /** Defaults to `text`. */
  accessibilityLabel?: string;
}
