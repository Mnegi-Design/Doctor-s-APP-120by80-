import "@testing-library/react-native/extend-expect";
import { act } from "react";
import "react-native-gesture-handler/jestSetup";

import {
  render,
  userEvent,
  screen,
  fireEvent,
} from "@testing-library/react-native";

jest.mock("@expo/vector-icons", () => ({
  MaterialIcons: "",
  MaterialCommunityIcons: "",
}));

jest.mock("react-native", () => {
  const rn = jest.requireActual("react-native");
  const spy = jest.spyOn(rn.Animated, "View", "get");
  spy.mockImplementation(() => jest.fn(({ children }) => children));
  return rn;
});

jest.mock("expo-camera", () => {
  return jest.fn;
});

// include this section and the NativeAnimatedHelper section for mocking react-native-reanimated
jest.mock("react-native-reanimated", () => {
  const Reanimated = require("react-native-reanimated/mock");

  // The mock for `call` immediately calls the callback which is incorrect
  // So we override it with a no-op
  Reanimated.default.call = () => {};

  return Reanimated;
});

jest.mock("react-native-keyboard-controller", () => {
  return { useKeyboardHandler: jest.fn() };
});

jest.mock("@react-native-async-storage/async-storage", () => {
  return require("@react-native-async-storage/async-storage/jest/async-storage-mock");
});

// Silence the warning: Animated: `useNativeDriver` is not supported because the native animated module is missing
// jest.mock("react-native/Libraries/Animated/NativeAnimatedHelper");

export { render, userEvent, screen, fireEvent, act };
