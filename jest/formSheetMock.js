// Jest stand-in for react-native-screens/experimental's FormSheet (a native
// view controller that Jest can't render). Like the real one it always renders
// its children (the native controller decides what is on screen; Sheet's lazy
// mount is Sheet's own doing). A test drives the native events through the
// View's props:
//   fireEvent(screen.getByTestId("form-sheet-mock"), "nativeDismiss")
//   fireEvent(screen.getByTestId("form-sheet-mock"), "nativeDismissPrevented")
//   fireEvent(screen.getByTestId("form-sheet-mock"), "didDisappear")
// The props the Sheet passed (isOpen, detents, preventNativeDismiss,
// nativeContainerStyle, ...) are on that View too, for assertions.
const React = require("react");
const { View } = require("react-native");

function FormSheet({
  children,
  onNativeDismiss,
  onNativeDismissPrevented,
  onDidDisappear,
  ...rest
}) {
  return React.createElement(
    View,
    {
      testID: "form-sheet-mock",
      onNativeDismiss: () => onNativeDismiss?.({ nativeEvent: {} }),
      onNativeDismissPrevented: () =>
        onNativeDismissPrevented?.({ nativeEvent: {} }),
      onDidDisappear: () => onDidDisappear?.({ nativeEvent: {} }),
      ...rest,
    },
    children
  );
}

module.exports = { FormSheet };
