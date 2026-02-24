import { StyleSheet, useWindowDimensions, View } from "react-native";
import React, { useEffect } from "react";
import { SafeAreaView } from "react-native-safe-area-context";

import { colors, spacing } from "design-constants";
import { Typography, Logo, logoSize } from "shared/components";
import { pageStyle } from "shared/styles";
import { SettingsScreenProps } from "..";
import { useNotification } from "shared/hooks";

type UnderReviewProps = SettingsScreenProps<"UnderReview">;

export const UnderReview = ({ navigation }: UnderReviewProps) => {
  const { updatePermissionRequirement } = useNotification();

  useEffect(() => {
    updatePermissionRequirement("soft");
  }, [updatePermissionRequirement]);

  return (
    <SafeAreaView style={pageStyle.container}>
      <View style={styles.layoutContainer}>
        <View style={styles.contentContainer}>
          <Logo
            size={logoSize({
              deviceSize: useWindowDimensions(),
              logoSizeInDesign: { width: 220, height: 172 },
            })}
          />

          <View style={styles.textContainer}>
            <Typography
              variant="H_MD"
              align="center"
              fontWeight="SEMIBOLD"
              color={colors.text.PRIMARY}
            >
              Your profile is under review
            </Typography>
            <Typography
              variant="P_LG"
              fontWeight="REGULAR"
              color={colors.text.PRIMARY}
            >
              Your profile has been submitted & will be reviewed by our team.
              You will be notified through email if any extra information is
              needed.
              {/* In the meantime, you can plan your schedule and add your
                preferences. */}
            </Typography>
          </View>
        </View>
        {/* <Button
            onPress={() => navigation.navigate("AddDetails")}
            variant="filled"
            label="Add more details"
          /> */}
      </View>
    </SafeAreaView>
  );
};

/**
 * There are custom spacing used here, which are not defined in
 * the design system.
 */
const styles = StyleSheet.create({
  layoutContainer: {
    flex: 1,
    justifyContent: "space-between",
    paddingBottom: spacing.XLG,
  },
  contentContainer: {
    flex: 1,
    gap: 60,
    paddingTop: 56,
  },
  textContainer: { flex: 1, gap: spacing.MD },
});
