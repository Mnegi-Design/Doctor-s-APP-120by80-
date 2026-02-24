import { StyleSheet, ActivityIndicator, View } from "react-native";
import { colors, spacing } from "design-constants";
import { Typography } from "shared/components";

export function Loader({ message }: { message?: string }) {
  return (
    <View style={styles.container}>
      <ActivityIndicator color={colors.bg.BRAND} size={"large"} />
      {message && (
        <Typography
          variant="P_MD"
          fontWeight="MEDIUM"
          color={colors.text.PRIMARY}
        >
          {message}
        </Typography>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: spacing.MD,
  },
});
