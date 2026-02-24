import { Platform } from "react-native";
import colors from "./colors";

export const shadow = {
  XSM: Platform.select({
    ios: {
      shadowColor: colors.BLACK,
      shadowOpacity: 0.1,
      shadowOffset: {
        width: 0,
        height: 4,
      },
      shadowRadius: 8 / 2,
    },
    android: {
      elevation: 2,
    },
  }),
  SM: Platform.select({
    ios: {
      shadowColor: colors.BLACK,
      shadowOpacity: 0.1,
      shadowOffset: {
        width: 0,
        height: 6,
      },
      shadowRadius: 12 / 2,
    },
    android: {
      elevation: 3,
    },
  }),
  MD: Platform.select({
    ios: {
      shadowColor: colors.BLACK,
      shadowOpacity: 0.1,
      shadowOffset: {
        width: 0,
        height: 8,
      },
      shadowRadius: 16 / 2,
    },
    android: {
      elevation: 4,
    },
  }),
  LG: Platform.select({
    ios: {
      shadowColor: colors.BLACK,
      shadowOpacity: 0.1,
      shadowOffset: {
        width: 0,
        height: 10,
      },
      shadowRadius: 20 / 2,
    },
    android: {
      elevation: 6,
    },
  }),
  XLG: Platform.select({
    ios: {
      shadowColor: colors.BLACK,
      shadowOpacity: 0.1,
      shadowOffset: {
        width: 0,
        height: 12,
      },
      shadowRadius: 24 / 2,
    },
    android: {
      elevation: 12,
    },
  }),
};
