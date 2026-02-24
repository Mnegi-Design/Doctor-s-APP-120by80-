import { Appearance } from "react-native";
import Colors from "./colors";

const isDarkMode = () => Appearance.getColorScheme() === "dark";
// hex values for common alpha (opacity values) being used in the app
// 1. 0.08 -> 0.08 * 255 = 20.4 -> 14 in hex
// 2. 0.1 -> 0.1 * 255 = 25.5 -> 19 in hex
// 3. 0.12 -> 0.12 * 255 = 30.6 -> 1E in hex
// 4. 0.28 -> 0.28 * 255 = 71.4 -> 47 in hex
// 5. 0.38 -> 0.38 * 255 = 96.9 -> 61 in hex

export const bg = {
  BRAND: isDarkMode() ? Colors.PRIMARY_400 : Colors.SECONDARY_700,
  BRAND_PRESSED: isDarkMode()
    ? "rgba(45, 69, 3, 0.8)" // colors.PRIMARY_900
    : "rgba(0, 114, 103, 0.1)", // colors.SECONDARY_600
  // BRAND_LIGHTEST: `rgba(0, 114, 103, ${isDarkMode() ? 0.28 : 0.08})`, // colors.SECONDARY_600
  BRAND_LIGHTEST: isDarkMode()
    ? "rgba(236, 255, 194, 0.28)"
    : "rgba(0, 114, 103, 0.08)", // colors.SECONDARY_600
  BRAND_SECONDARY: Colors.PRIMARY_400,
  PRIMARY: isDarkMode() ? Colors.DARK_900 : Colors.WHITE,
  SECONDARY: isDarkMode() ? Colors.DARK_800 : Colors.SNEUTRAL_100,
  DISABLED: "rgba(28, 29, 29, 0.12)", // SNEUTRAL_900
  SECONDARY_DISABLED: "rgba(30, 30, 29, 0.12)", // PENUTRAL_900
  CHECKBOX_CHECKED: Colors.SECONDARY_500,
  ERROR: Colors.WARNING_500,
  WARNING: isDarkMode() ? Colors.WARNING_800 : Colors.WARNING_100,
  SUCCESS: Colors.PRIMARY_700,
  TOAST: isDarkMode() ? "rgba(33, 33, 33, 0.9)" : "rgba(255, 255, 255, 0.9)",
};

export const border = {
  DEFAULT: isDarkMode() ? Colors.SNEUTRAL_400 : Colors.SNEUTRAL_300,
  DISABLED: isDarkMode() ? "rgba(84, 87, 87, 0.12)" : "rgba(28, 29, 29, 0.12)", // SNEUTRAL_900, SNEUTRAL_700
  ERROR: Colors.WARNING_500,
  BRAND: isDarkMode() ? Colors.PRIMARY_400 : Colors.SECONDARY_600,
  GRADIENT_2_START: Colors.INDIGO_600,
  GRADIENT_2_END: Colors.ORCHID_600,
};

export const text = {
  PRIMARY: isDarkMode() ? Colors.SNEUTRAL_50 : Colors.SNEUTRAL_900,
  BRAND: isDarkMode() ? Colors.PRIMARY_400 : Colors.SECONDARY_700,
  BRAND_LIGHT: isDarkMode() ? Colors.PRIMARY_500 : Colors.SECONDARY_500,
  WHITE: isDarkMode() ? Colors.SNEUTRAL_900 : Colors.WHITE,
  DISABLED: isDarkMode()
    ? "rgba(168, 174, 174, 0.38)"
    : "rgba(84, 87, 87, 0.38)", // SNEUTRAL_900, SNEUTRAL_700
  LABEL: isDarkMode() ? Colors.SNEUTRAL_400 : Colors.SNEUTRAL_700,
  PLACEHOLDER: isDarkMode() ? Colors.SNEUTRAL_700 : Colors.SNEUTRAL_500,
  ERROR: Colors.WARNING_500,
  ICON: isDarkMode() ? Colors.SNEUTRAL_400 : Colors.SNEUTRAL_700,
  SECONDARY_DEFAULT: Colors.SECONDARY_800,
  SECONDARY_DISABLED: isDarkMode()
    ? "rgba(90, 91, 88, 0.38)" // PNEUTRAL_700
    : "rgba(30, 30, 29, 0.38)", // PENUTRAL_900
};

export const overlay = {
  FILLED_PRESSED: "rgba(255, 255, 255, 0.1)", // WHITE
  MODAL_BACKDROP: isDarkMode() ? "rgba(100, 100, 100, 0.7)" : "rgba(0,0,0,0.7)",
  TEXT_BACKDROP: "rgba(0,0,0,0.9)",
};

export const misc = {
  ONLINE: Colors.PRIMARY_700,
  // OFFLINE: Colors.SNEUTRAL_400,
  OFFLINE: Colors.WARNING_400,
};
