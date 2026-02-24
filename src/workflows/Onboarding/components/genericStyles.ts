import { spacing } from "design-constants";
import { StyleSheet } from "react-native";

export const formStyles = StyleSheet.create({
  container: {
    gap: spacing.XLG,
  },
  horizontalContainer: {
    flexDirection: "row",
    flex: 1,
    gap: spacing.MD,
  },
  uploadingContainer: {
    gap: spacing.XLG,
  },
});
