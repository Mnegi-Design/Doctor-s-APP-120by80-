import { StyleSheet } from "react-native";

import { spacing } from "design-constants";

export const contentStyles = StyleSheet.create({
  container: {
    justifyContent: "space-between",
    flex: 1,
    gap: spacing.XSM,
  },
});

/**
 * TODO: Fix this to be a different name or something
 * this is used in personal detail, education detail and professional detail screens
 */

export const formStyles = StyleSheet.create({
  container: {
    flex: 1,
    marginTop: spacing.XSM,
    justifyContent: "space-between",
    gap: spacing.XLG,
  },
});
