/** @type {import('jest').Config} */
module.exports = {
  preset: "@react-native/jest-preset",
  // Babel config lives here rather than in a root babel.config.js so it can't
  // leak into the example app, which compiles ../src with babel-preset-expo.
  transform: {
    "^.+\\.(js|ts|tsx)$": [
      "babel-jest",
      {
        presets: ["module:@react-native/babel-preset"],
        plugins: ["react-native-worklets/plugin"],
      },
    ],
  },
  transformIgnorePatterns: [
    "node_modules/(?!((jest-)?react-native|@react-native(-community)?|react-native-reanimated|react-native-worklets|@react-native-vector-icons)/)",
  ],
  // Reanimated/worklets ship a resolver that picks their JS (non-native)
  // implementations under Jest.
  resolver: "react-native-reanimated/jest/resolver",
  setupFiles: ["<rootDir>/jest.setup.js"],
  roots: ["<rootDir>/src"],
};
