import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Keyboard,
  Platform,
  ScrollView,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
  useWindowDimensions,
} from "react-native";
import { FormSheet } from "react-native-screens/experimental";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useThemedStyle } from "../../hooks/useThemedStyle";
import { AtlasLabelsContext } from "../../context";
import { Button } from "../Button";

import SheetHeader from "./components/SheetHeader";

export type SheetProps = {
  open: boolean;
  /** Called with false after a swipe, a backdrop tap or Android back. */
  setOpen: (open: boolean) => void;
  /**
   * While true, a swipe down or a tap above the sheet doesn't close it (and
   * setOpen isn't called); onDismissPrevented is called instead. Closing from
   * code (open={false}) still works. iOS only: on Android, Back, the scrim and
   * a swipe still close the sheet and call setOpen(false). Default false.
   */
  preventDismiss?: boolean;
  /** Called when the user tried to close the sheet while preventDismiss is true (iOS). */
  onDismissPrevented?: () => void;
  /** Centred h2 title at the top of the sheet. */
  title?: string;
  /** Low-contrast line under the title. */
  subtitle?: string;
  /** Replaces the title block. */
  headerComponent?: React.ReactNode;
  /**
   * Called by the Save button, after which the sheet closes. With `onSave`
   * the sheet draws Cancel (closes without saving) and Save at the bottom;
   * their words come from `AtlasLabelsContext`.
   */
  onSave?: () => void;
  /**
   * Pinned under the content; stays visible when the content scrolls.
   * Replaces the Cancel / Save buttons.
   */
  footer?: React.ReactNode;
  children?: React.ReactNode;
  /** Render the children in a plain View instead of a ScrollView. */
  disableScroll?: boolean;
  /** Pad the content box by baseSize × 5 (default true). */
  defaultMargins?: boolean;
  /** Native resting heights: fractions of the screen, or "fitToContents" (default). */
  detents?: "fitToContents" | number[];
  /** The content box inside the native sheet. */
  containerStyle?: StyleProp<ViewStyle>;
  testID?: string;
};

/** iOS 26 draws the floating Liquid Glass sheet when no background is set. */
const LIQUID_GLASS_IOS_VERSION = 26;

/**
 * Not styling: a system measurement. With fitToContents the native sheet never
 * tells JS how tall it may get, and on iOS its large detent stops this far
 * under the top safe-area inset (measured on iOS 27 in spike 001).
 */
const IOS_LARGE_DETENT_TOP_GAP = 10;

const isLiquidGlass = () =>
  Platform.OS === "ios" &&
  parseInt(String(Platform.Version), 10) >= LIQUID_GLASS_IOS_VERSION;

/**
 * Android's sheet ignores the IME (the dialog is edge to edge, so adjustResize
 * never applies) and the keyboard covers it. Track the keyboard height so the
 * content can be padded by it, which grows the fitToContents detent and lifts
 * the sheet onto the keyboard. Listens only while `active` (content mounted),
 * so closed sheets don't re-render on every keyboard change.
 */
const useAndroidKeyboardHeight = (active: boolean) => {
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  useEffect(() => {
    if (Platform.OS !== "android" || !active) {
      return;
    }
    // The keyboard may already be up when the sheet opens.
    setKeyboardHeight(
      Keyboard.isVisible() ? (Keyboard.metrics()?.height ?? 0) : 0
    );
    const show = Keyboard.addListener("keyboardDidShow", (e) =>
      setKeyboardHeight(e.endCoordinates.height)
    );
    const hide = Keyboard.addListener("keyboardDidHide", () =>
      setKeyboardHeight(0)
    );
    return () => {
      show.remove();
      hide.remove();
    };
  }, [active]);
  return keyboardHeight;
};

const numberOr = (fallback: number, ...values: unknown[]) => {
  const value = values.find((v) => v !== undefined);
  return typeof value === "number" ? value : fallback;
};

/**
 * A native form sheet (react-native-screens FormSheet): on iOS 26+ the system
 * Liquid Glass sheet, on iOS 18–25 the docked system sheet and on Android the
 * Material bottom sheet, both painted `backgroundPrimary`.
 */
const Sheet = ({
  open,
  setOpen,
  preventDismiss = false,
  onDismissPrevented,
  title,
  subtitle,
  headerComponent,
  onSave,
  footer,
  children,
  disableScroll = false,
  defaultMargins = true,
  detents = "fitToContents",
  containerStyle,
  testID,
}: SheetProps) => {
  const { styles, theme } = useStyles();
  const labels = useContext(AtlasLabelsContext);
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const fitToContents = detents === "fitToContents";

  // Workaround 1: mount the content only while the sheet is presented. Content
  // mounted together with the FormSheet makes iOS fitToContents open at the
  // large detent (its first layout reaches native before the host is wired).
  // After a close the content stays until the sheet has finished leaving, so
  // it doesn't vanish mid-animation; a reopen before then keeps it.
  const [mounted, setMounted] = useState(open);
  const openRef = useRef(open);
  useEffect(() => {
    openRef.current = open;
    if (open) {
      setMounted(true);
    }
  }, [open]);
  const showContent = open || mounted;

  const onDidDisappear = useCallback(() => {
    if (!openRef.current) {
      setMounted(false);
    }
  }, []);
  const onNativeDismiss = useCallback(() => setOpen(false), [setOpen]);
  // The native sheet blocks the swipe and backdrop tap itself and reports the
  // attempt (iOS). react-native-screens 4.30 doesn't implement the guard on
  // Android, and Back goes to the sheet's own dialog there, never to JS
  // BackHandler, so Android keeps closing and reporting onNativeDismiss.
  const onNativeDismissPrevented = useCallback(
    () => onDismissPrevented?.(),
    [onDismissPrevented]
  );

  // Workaround 3: Android keyboard padding (see useAndroidKeyboardHeight).
  const keyboardHeight = useAndroidKeyboardHeight(showContent);

  const nativeContainerStyle = useMemo(
    () =>
      isLiquidGlass()
        ? undefined
        : { backgroundColor: theme.colors.backgroundPrimary },
    [theme]
  );

  const boxSizing = useMemo<ViewStyle>(() => {
    if (!fitToContents) {
      return { flex: 1 };
    }
    // Workaround 2: fitToContents never reports the sheet's max height, so cap
    // the content from the window: iOS stops under the top inset plus a gap,
    // Android can reach the status bar. The ScrollView shrinks inside the cap,
    // which keeps the title and footer on screen.
    return {
      maxHeight:
        Platform.OS === "ios"
          ? windowHeight - insets.top - IOS_LARGE_DETENT_TOP_GAP
          : windowHeight - insets.top,
    };
  }, [fitToContents, windowHeight, insets.top]);

  const androidBottom = useMemo<ViewStyle | undefined>(() => {
    if (Platform.OS !== "android") {
      return undefined;
    }
    const own = StyleSheet.flatten(containerStyle) ?? {};
    const padding = numberOr(
      defaultMargins ? theme.size.baseSize * 5 : 0,
      own.paddingBottom,
      own.paddingVertical,
      own.padding
    );
    // The docked sheet runs under the nav bar; with the keyboard up the
    // keyboard height replaces that inset.
    return {
      paddingBottom:
        padding + (keyboardHeight > 0 ? keyboardHeight : insets.bottom),
    };
  }, [
    containerStyle,
    defaultMargins,
    theme,
    keyboardHeight,
    insets.bottom,
  ]);

  const bodyStyle = fitToContents ? styles.bodyFit : styles.bodyFill;

  // UIKit puts the bottom safe area under a custom (fitToContents) detent's
  // content, on top of the content's own padding: 25 pt left 56 pt under the
  // footer on iOS 27 against the system sheet's 36 pt. The padding gives the
  // inset back, keeping at least baseSize.
  const iosBottom = useMemo<ViewStyle | undefined>(() => {
    if (Platform.OS !== "ios" || !fitToContents) {
      return undefined;
    }
    if (!defaultMargins) {
      return { paddingBottom: 0 };
    }
    const base = theme.size.baseSize;
    return { paddingBottom: Math.max(base * 5 - insets.bottom, base) };
  }, [fitToContents, defaultMargins, theme, insets.bottom]);

  return (
    <FormSheet
      isOpen={open}
      detents={detents}
      onNativeDismiss={onNativeDismiss}
      preventNativeDismiss={preventDismiss}
      onNativeDismissPrevented={onNativeDismissPrevented}
      onDidDisappear={onDidDisappear}
      nativeContainerStyle={nativeContainerStyle}
      // iOS corners stay the system's (concentric on 26+); Android takes the
      // theme's corner radius as is.
      preferredCornerRadius={
        Platform.OS === "android" ? theme.borderRadius : undefined
      }
    >
      {showContent && (
        <View
          testID={testID}
          style={[
            defaultMargins ? styles.box : styles.boxNoMargins,
            boxSizing,
            iosBottom,
            containerStyle,
            androidBottom,
          ]}
        >
          <SheetHeader title={title} subtitle={subtitle}>
            {headerComponent}
          </SheetHeader>
          {disableScroll ? (
            <View style={bodyStyle}>{children}</View>
          ) : (
            <ScrollView
              style={bodyStyle}
              bounces={false}
              // Workaround 4: the first tap on a control while the keyboard is
              // up must reach the control, not just dismiss the keyboard.
              keyboardShouldPersistTaps="handled"
            >
              {children}
            </ScrollView>
          )}
          {footer ? (
            <View style={styles.footer}>{footer}</View>
          ) : (
            !!onSave && (
              <View style={[styles.footer, styles.actions]}>
                <Button
                  testID={testID ? `${testID}-cancel` : undefined}
                  appearance="plain"
                  text={labels.cancel}
                  onPress={() => setOpen(false)}
                  containerStyle={styles.action}
                />
                <Button
                  testID={testID ? `${testID}-save` : undefined}
                  text={labels.save}
                  onPress={() => {
                    onSave();
                    setOpen(false);
                  }}
                  containerStyle={styles.action}
                />
              </View>
            )
          )}
        </View>
      )}
    </FormSheet>
  );
};

export default Sheet;

const useStyles = () =>
  useThemedStyle(
    useCallback(
      (theme) =>
        StyleSheet.create({
          box: { padding: theme.size.baseSize * 5 },
          boxNoMargins: { padding: 0 },
          // Shrinks (and scrolls) when header + content + footer exceed the
          // cap, so the footer stays pinned.
          bodyFit: { flexGrow: 0, flexShrink: 1 },
          // A fixed detent: fill it, footer at the bottom.
          bodyFill: { flex: 1 },
          footer: { paddingTop: theme.size.baseSize * 5 },
          // Cancel (plain) and Save (primary) share the row.
          actions: { flexDirection: "row", columnGap: theme.size.baseSize * 3 },
          action: { flex: 1 },
        }),
      []
    )
  );
