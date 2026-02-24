import { StyleSheet, Text, View } from "react-native";
import React from "react";
import { FONTS } from "design-constants/fonts";

// TODO: Check if PolicyOptions is used
export const PolicyOptions = () => {
  return (
    <View style={styles.policyOptions}>
      <Text style={styles.optionTxt}>Terms of Service</Text>
      <Text style={styles.optionTxt}>Privacy Policy</Text>
      <Text style={styles.optionTxt}>Content Policies</Text>
    </View>
  );
};

export const Policy = () => {
  return (
    <View style={styles.policyContainer}>
      <Text style={styles.policyHeading}>By continuing, you agree to our</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  policyContainer: {},
  policyHeading: {
    color: "#4F4D49", // TODO: Add color to constants
    textAlign: "center",
    fontStyle: "normal",
    fontFamily: FONTS.OPEN_SANS_REGULAR,
    fontSize: 12,
    lineHeight: 19,
    letterSpacing: -0.165,
  },
  policyOptions: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
  },
  optionTxt: {
    textDecorationLine: "underline",
    color: "#4F4D49", // TODO: Add color to constants
    textAlign: "center",
    fontStyle: "normal",
    fontFamily: FONTS.OPEN_SANS_REGULAR,
    fontSize: 12,
    lineHeight: 25,
    letterSpacing: -0.165,
  },
});
