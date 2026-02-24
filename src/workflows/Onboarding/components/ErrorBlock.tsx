import { View, StyleSheet } from "react-native";

import { Typography } from "shared/components";
import { colors, spacing } from "design-constants";

/**
 * TODO: This has been invoked in another workflow, plan to make this
 * be more generic to allow for easier usage across the app.
 */
export function ErrorBlock({ errors }: { errors: string[] }) {
  return (
    <View style={styles.container}>
      {errors.map((error, index) => (
        <Typography
          variant="P_SM"
          color={colors.text.ERROR}
          key={`error-${index}`}
        >
          {error}
        </Typography>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: spacing.XSM,
    backgroundColor: colors.bg.WARNING,
    borderRadius: spacing.XSM,
    paddingHorizontal: spacing.MD,
    gap: spacing.XXSM,
  },
});
