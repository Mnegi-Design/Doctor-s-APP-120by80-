import type { ComponentProps } from "react";
import {
  ActivityIndicator,
  Appearance,
  Modal,
  StyleSheet,
  View,
} from "react-native";

import { colors, spacing } from "design-constants";
import { Typography } from "./Typography";

export function DefaultLoader({
  message,
  size = "large",
}: {
  message?: string;
  size?: ComponentProps<typeof ActivityIndicator>["size"];
}) {
  return (
    <View style={styles.centeredContent}>
      <ActivityIndicator size={size} color={colors.text.BRAND} />
      {message && (
        <View style={styles.messageContainer}>
          <Typography variant="L_LG" fontWeight="MEDIUM">
            {message}
          </Typography>
        </View>
      )}
    </View>
  );
}

export function OverlayLoader({
  open,
  message,
  size = "large",
}: {
  open: boolean;
  message?: string;
  size?: ComponentProps<typeof ActivityIndicator>["size"];
}) {
  return (
    <Modal transparent visible={open}>
      <View style={styles.overlay} />
      <View style={styles.centeredContent}>
        <ActivityIndicator size={size} color={colors.border.GRADIENT_2_END} />
        {message && (
          <View style={styles.messageContainer}>
            <Typography
              variant="L_LG"
              fontWeight="MEDIUM"
              color={colors.text.WHITE}
            >
              {message}
            </Typography>
          </View>
        )}
      </View>
    </Modal>
  );
}

const isDarkMode = () => Appearance.getColorScheme() === "dark";

const styles = StyleSheet.create({
  centeredContent: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: colors.bg.PRIMARY,
  },
  messageContainer: {
    marginTop: spacing.MD,
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: isDarkMode()
      ? "rgba(255, 255, 255, 0.7)"
      : "rgba(0, 0, 0, 0.7)",
  },
});
