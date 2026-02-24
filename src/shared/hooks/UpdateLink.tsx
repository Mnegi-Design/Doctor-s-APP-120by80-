import { View, StyleSheet, Platform } from "react-native";
import * as Linking from "expo-linking";

import { spacing } from "design-constants";
import { Button, Typography } from "shared/components";
import { SizedLogo } from "workflows/Onboarding/components";

const APP_STORE_URL = "https://apps.apple.com/us/app/120by80/id6742688151";
const PLAY_STORE_URL =
  "https://play.google.com/store/apps/details?id=com.chikitsamitra.doctorapp&hl=en_IN";

/**
 * This component is only required by the useAuth hook to display when
 * the app version is no longer supported.
 * This is intentionally kept private as it is not to be expored from the
 * shared hooks module.
 */
export function _UpdateAppVersion() {
  return (
    <View style={styles.container}>
      <SizedLogo />
      <View style={styles.content}>
        <Typography variant="H_SM">
          This app version is no longer supported. Please update to the latest
          version.
        </Typography>
        <Button
          size="large"
          onPress={() => {
            if (Platform.OS === "ios") {
              Linking.openURL(APP_STORE_URL);
            } else if (Platform.OS === "android") {
              Linking.openURL(PLAY_STORE_URL);
            }
          }}
        >
          Update
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    gap: spacing.MD,
    paddingHorizontal: spacing.MD,
  },
  content: { gap: spacing.MD },
});
