import { View, Pressable, StyleSheet } from "react-native";

import { Typography } from "shared/components";
import { colors, spacing } from "design-constants";

/**
 * A component that displays two texts in a row, where the second text
 * is underlined. This is generally used in the workflow to display a text as a
 * link to another screen.
 */
export function TextLineButton({
  pressHandler,
  text,
  underlinedText,
}: {
  pressHandler: () => void;
  text: string;
  underlinedText: string;
}) {
  return (
    <Pressable onPress={pressHandler}>
      <View style={styles.lineButtonContainer}>
        <Typography variant="P_MD" color={colors.text.LABEL}>
          {text}
        </Typography>
        <Typography
          variant="P_MD"
          color={colors.text.LABEL}
          style={{ textDecorationLine: "underline" }}
        >
          {underlinedText}
        </Typography>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  lineButtonContainer: {
    flexDirection: "row",
    marginHorizontal: "auto",
    gap: spacing.XXSM,
    flexWrap: "wrap",
  },
});
