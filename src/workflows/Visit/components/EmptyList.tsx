import { StyleSheet, View } from "react-native";

import { colors } from "design-constants";
import { Typography } from "shared/components";

export function EmptyList({ message }: { message: string }) {
  return (
    <View style={styles.container}>
      <Typography variant="P_MD" color={colors.text.DISABLED}>
        {message}
      </Typography>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
