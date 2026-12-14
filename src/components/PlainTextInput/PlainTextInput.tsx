import React, { useCallback } from "react";
import { StyleSheet, TextInput as RNTextInput, View } from "react-native";

import { useThemedStyle } from "../../hooks";
import { Text } from "../Text";

import { PlainTextInputProps } from "./types";

/**
 * A borderless, label-less text field in a larger font, for a sheet whose
 * only control is text (rename, notes). An error shows under the text, in the
 * same colour and size as the other fields' errors, and the text keeps its
 * own colour.
 */
const PlainTextInput = ({
  value,
  onChangeText,
  accessibilityLabel,
  accessibilityHint,
  placeholder,
  error,
  align = "center",
  multiline = false,
  testID,
  containerStyle,
  ...rest
}: PlainTextInputProps) => {
  const { styles, theme } = useStyles();
  const { colors } = theme;

  // Screen readers hear the error as the field's hint, before any hint the
  // caller gave.
  const hint = error
    ? [error, accessibilityHint].filter(Boolean).join(". ")
    : accessibilityHint;

  return (
    <View style={containerStyle}>
      <RNTextInput
        testID={testID}
        keyboardAppearance={theme.keyboardAppearance}
        {...rest}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        multiline={multiline}
        accessibilityLabel={accessibilityLabel}
        accessibilityHint={hint}
        placeholderTextColor={colors.foregroundLowContrast}
        selectionColor={colors.primary}
        cursorColor={colors.primary}
        style={[
          styles.input,
          multiline ? styles.multiline : styles.singleLine,
          { textAlign: align },
        ]}
      />
      {!!error && (
        <Text
          testID={testID ? `${testID}-error` : undefined}
          category="p2"
          status="error"
          style={[styles.error, { textAlign: align }]}
          // Already read as the field's hint.
          importantForAccessibility="no"
          accessibilityElementsHidden
        >
          {error}
        </Text>
      )}
    </View>
  );
};

export default PlainTextInput;

const useStyles = () =>
  useThemedStyle(
    useCallback(
      (t) =>
        StyleSheet.create({
          input: {
            fontFamily: t.typography.h3.fontFamily,
            fontSize: t.typography.h3.fontSize,
            fontWeight: t.typography.h3.fontWeight,
            color: t.colors.foregroundHighContrast,
            minHeight: t.size.baseSize * 9,
            paddingHorizontal: 0,
            paddingVertical: 0,
          },
          // No lineHeight on a single line: iOS draws a single-line field's
          // text off-centre when one is set.
          singleLine: {
            textAlignVertical: "center",
          },
          multiline: {
            lineHeight: t.typography.h3.lineHeight,
            textAlignVertical: "top",
          },
          // Spaced like FieldError, without its side padding: the message
          // lines up with the text.
          error: {
            marginTop: t.size.baseSize * 1,
          },
        }),
      []
    )
  );
