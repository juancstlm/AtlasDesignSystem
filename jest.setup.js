require("react-native-reanimated").setUpTests();

// FormSheet is a native view controller; see jest/formSheetMock.js.
jest.mock("react-native-screens/experimental", () =>
  require("./jest/formSheetMock")
);
