import { StyleSheet } from "react-native";

import { borderRadius, colors, spacing } from "design-constants";
import { typographyStyles } from "shared/styles";

const bottomRightRounded = {
  borderColor: colors.border.DEFAULT,
  borderBottomRightRadius: 4,
  borderTopRightRadius: 0,
  borderBottomLeftRadius: 0,
  borderTopLeftRadius: 0,
};

const bottomLeftRounded = {
  borderColor: colors.border.DEFAULT,
  borderBottomRightRadius: 0,
  borderTopRightRadius: 0,
  borderBottomLeftRadius: 4,
  borderTopLeftRadius: 0,
};

const topRightRounded = {
  borderColor: colors.border.DEFAULT,
  borderBottomRightRadius: 0,
  borderTopRightRadius: 4,
  borderBottomLeftRadius: 0,
  borderTopLeftRadius: 0,
};

const topLeftRounded = {
  borderColor: colors.border.DEFAULT,
  borderBottomRightRadius: 0,
  borderTopRightRadius: 0,
  borderBottomLeftRadius: 0,
  borderTopLeftRadius: 4,
};

const bottomRounded = {
  borderColor: colors.border.DEFAULT,
  borderBottomRightRadius: 4,
  borderTopRightRadius: 0,
  borderBottomLeftRadius: 4,
  borderTopLeftRadius: 0,
};

const noRoundedBorder = {
  borderColor: colors.border.DEFAULT,
  borderRadius: 0,
};

export const dropdownStyles = StyleSheet.create({
  placeholderStyle: {
    color: colors.text.PLACEHOLDER,
    flex: 1,
    ...typographyStyles.P_MD,
  },
  defaultStyle: {
    // TODO: Make this be dependent upon the variant props so that
    // it mimics the design system requirements for input fields
    minHeight: 56,
    paddingHorizontal: spacing.XSM,
    backgroundColor: colors.bg.PRIMARY,
    borderColor: colors.border.DEFAULT,
    borderRadius: borderRadius.XSM,
  },
  textStyle: {
    color: colors.text.PRIMARY,
    flex: 1,
    // overflow: "hidden",
    ...typographyStyles.P_MD,
  },
  dropdownContainer: {
    borderWidth: 1,
    ...bottomRounded,
    backgroundColor: colors.bg.PRIMARY,
  },
  bottomRounded: bottomRounded,
  bottomLeftRounded: bottomLeftRounded,
  bottomRightRounded: bottomRightRounded,
  topRightRounded: topRightRounded,
  topLeftRounded: topLeftRounded,
  noRoundedBorder: noRoundedBorder,
  searchTextInput: {
    flexDirection: "row",
    flexGrow: 1,
    verticalAlign: "middle",
    textAlignVertical: "center",
    padding: spacing.XXSM,
    minHeight: 40,
    ...typographyStyles.L_LG,
  },
  searchContainer: {
    padding: spacing.XXSM,
  },
});
