import { View, Pressable, StyleSheet } from "react-native";

import { Typography } from "shared/components";
import { colors, spacing } from "design-constants";

/**
 * This component is very similar to the TextLineButton in SignInSignUp.
 * The difference is the lack of text prop, as there is no non-underlined text.
 * Additionally, the font size is different as well as the color of the text.
 */
export function TextLineButton({
  pressHandler,
  // text,
  underlinedText,
}: {
  pressHandler: () => void;
  // text: string;
  underlinedText: string;
}) {
  return (
    <Pressable onPress={pressHandler} style={{ minWidth: 48 }}>
      <View style={styles.lineButtonContainer}>
        {/* <Typography variant="P_MD" color={colors.text.LABEL}>
          {text}
        </Typography> */}
        <Typography
          variant="L_MD"
          color={colors.text.PRIMARY}
          fontWeight="REGULAR"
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
  },
});
