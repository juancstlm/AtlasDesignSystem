// Jest stand-in for react-native-screens/experimental's FormSheet (a native
// view controller that Jest can't render). It renders its children in a View
// while `isOpen`, and a test drives the native dismiss through the View's
// `onNativeDismiss` prop:
//   fireEvent(screen.getByTestId("form-sheet-mock"), "nativeDismiss")
// The props the Sheet passed are on that View too, for assertions.
const React = require("react");
const { View } = require("react-native");

function FormSheet({ isOpen, children, onNativeDismiss, ...rest }) {
  return React.createElement(
    View,
    {
      testID: "form-sheet-mock",
      isOpen,
      onNativeDismiss: () => onNativeDismiss?.({ nativeEvent: {} }),
      ...rest,
    },
    isOpen ? children : null
  );
}

module.exports = { FormSheet };
