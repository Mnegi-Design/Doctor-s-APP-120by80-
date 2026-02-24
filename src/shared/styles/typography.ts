import { StyleSheet } from "react-native";
import { FONTS } from "design-constants";

/**
 * Typography styles for consistent text formatting across the application
 *
 * Naming convention:
 * - H_*: Heading styles (XLG, LG, MD, SM, XSM, XXSM)
 * - P_*: Paragraph styles (LG, MD, SM, XSM)
 * - L_*: Label styles (LG, MD, SM, XSM)
 */
export const typographyStyles = StyleSheet.create({
  H_XLG: {
    fontSize: 36,
    lineHeight: 44,
    letterSpacing: -0.72,
    fontFamily: FONTS.WORK_SANS_BOLD,
  },
  H_LG: {
    fontSize: 32,
    lineHeight: 40,
    letterSpacing: -0.64,
    fontFamily: FONTS.WORK_SANS_BOLD,
  },
  H_MD: {
    fontSize: 28,
    lineHeight: 36,
    letterSpacing: -0.56,
    fontFamily: FONTS.WORK_SANS_BOLD,
  },
  H_SM: {
    fontSize: 24,
    lineHeight: 32,
    letterSpacing: -0.48,
    fontFamily: FONTS.WORK_SANS_BOLD,
  },
  H_XSM: {
    fontSize: 20,
    lineHeight: 28,
    letterSpacing: -0.4,
    fontFamily: FONTS.WORK_SANS_BOLD,
  },
  H_XXSM: {
    fontSize: 18,
    lineHeight: 24,
    letterSpacing: -0.36,
    fontFamily: FONTS.WORK_SANS_BOLD,
  },
  P_LG: {
    fontSize: 18,
    lineHeight: 28,
    fontFamily: FONTS.WORK_SANS_MEDIUM,
  },
  P_MD: {
    fontSize: 16,
    lineHeight: 24,
    fontFamily: FONTS.WORK_SANS_MEDIUM,
  },
  P_SM: {
    fontSize: 14,
    lineHeight: 20,
    fontFamily: FONTS.WORK_SANS_MEDIUM,
  },
  P_XSM: {
    fontSize: 12,
    lineHeight: 20,
    fontFamily: FONTS.WORK_SANS_MEDIUM,
  },
  L_LG: {
    fontSize: 16,
    lineHeight: 18,
    fontFamily: FONTS.WORK_SANS_MEDIUM,
  },
  L_MD: {
    fontSize: 14,
    lineHeight: 16,
    fontFamily: FONTS.WORK_SANS_MEDIUM,
  },
  L_SM: {
    fontSize: 12,
    lineHeight: 16,
    fontFamily: FONTS.WORK_SANS_MEDIUM,
  },
  L_XSM: {
    fontSize: 10,
    lineHeight: 14,
    fontFamily: FONTS.WORK_SANS_MEDIUM,
  },
});
