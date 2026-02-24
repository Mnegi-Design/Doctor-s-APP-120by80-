import { Platform, StyleSheet } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { borderRadius, colors, spacing } from "design-constants";

import { typographyStyles } from "./typography";
export { typographyStyles };

export { dropdownStyles } from "./dropdown";

/**
 * @module shared/styles
 *
 * This module contains the shared styles for the application which
 * are repeatedly used to create consistent UIs.
 *
 */
export {
  pageStyle,
  iconStyles,
  bottomButtonStyles,
  modalStyles,
  inputVariantStyles,
};

const pageStyle = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg.PRIMARY,
    paddingHorizontal: spacing.MD,
  },
  horizontalPadding: {
    paddingHorizontal: spacing.MD,
  },
});

const iconStyles = StyleSheet.create({
  outline: {
    borderColor: colors.border.DEFAULT,
    borderWidth: 1,
    borderRadius: borderRadius.SM,
  },
});

/**
 * This method provides the styles needed to implement a bottom button
 * component. `bottomStyles` takes in the insets from the hook and then
 * returns styles which can be used to create a desired layout.
 *
 * **NOTE:** The styles do not use zIndex as it is expected that the
 * bottom button (or any other item/component) will be the last element
 * in the container so the auto zIndex will be correct.
 *
 * @example
 *
 * ```tsx
 *
 *  const insets = useSafeAreaInsets();
 *  const { container: bbContainer, contentBottomSpacing } =
 *    bottomButtonStyles(insets);
 *
 *  return (
 *    <SafeAreaProvider>
 *      <SafeAreaView>
 *        <FlatList
 *          // other props for the FlatList component
 *          contentContainerStyle={[styles.flatListContent, contentBottomSpacing]}
 *        />
 *        <View style={bbContainer}>
 *          <Button
 *            variant="filled"
 *            size="medium"
 *            onPress={() => navigation.goBack()}
 *          >
 *            Back to {patientName}
 *          </Button>
 *        </View>
 *      </SafeAreaView>
 *    </SafeAreaProvider>
 *  );
 * ```
 */
const bottomButtonStyles = (insets: ReturnType<typeof useSafeAreaInsets>) => {
  const additionalPadding = Platform.OS === "ios" ? 0 : spacing.MD;

  return {
    container: {
      backgroundColor: colors.bg.PRIMARY,
      paddingBottom: insets.bottom + additionalPadding,
      paddingTop: spacing.MD,
      borderTopRightRadius: borderRadius.MD,
      borderTopLeftRadius: borderRadius.MD,
      paddingHorizontal: spacing.MD,
      borderWidth: 1,
      borderColor: colors.border.DEFAULT,
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
    },
    contentBottomSpacing: {
      paddingBottom:
        insets.bottom +
        additionalPadding +
        spacing.XHG +
        (Platform.OS === "android" ? spacing.XXLG : 0),
    },
  } as const;
};

/**
 * Basic styles to create a modal consistent with the design system. For
 * modifications, partial styles can be used and custom ones can be leveraged
 * to create variations.
 *
 * A sample of how to create a styled modal is provided below for reference,
 * as well as an example of a bottom sheet modal.
 *
 * @example
 *
 * ```tsx
 *    <Modal
 *      visible={visible}
 *      animationType="slide"
 *      transparent={true}
 *      onRequestClose={onClose}
 *    >
 *      <View style={modalStyles.backdrop} />
 *      <View style={modalStyles.defaultContainer}>
 *        <View style={modalStyles.closeButtonRow}>
 *          <Pressable
 *            onPress={onClose}
 *            accessibilityLabel="Close modal"
 *            style={modalStyles.closeButton}
 *          >
 *            <MaterialIcons name="close" size={24} color={colors.text.WHITE} />
 *          </Pressable>
 *        </View>
 *
 *        <View style={modalStyles.contentCard}>
 *          <View>{children}</View>
 *        </View>
 *      </View>
 *    </Modal>
 * ```
 *
 * @example
 *
 * ```tsx
 * <Modal
 *   visible={showNewComplaintSheet}
 *   onRequestClose={() => setShowNewComplaintSheet(false)}
 *   transparent={true}
 * >
 *   <View style={modalStyles.backdrop} />
 *   <View
 *     style={[modalStyles.bottomSheetCardContainer, { maxHeight: "40%" }]}
 *   >
 *     <View style={modalStyles.closeButtonRow}>
 *       <View style={modalStyles.headingContainer}>
 *         <Typography variant="H_XSM" fontWeight="MEDIUM">
 *           Add New Complaint
 *         </Typography>
 *       </View>
 *       <Pressable style={modalStyles.closeButton} onPress={closeForm}>
 *         <MaterialIcons name="close" size={32} color={colors.text.ICON} />
 *       </Pressable>
 *     </View>
 *     <View>
 *       <Typography variant="P_MD" fontWeight="MEDIUM">
 *         New Complaint
 *       </Typography>
 *     </View>
 *   </View>
 * </Modal>
 * ```
 */
const modalStyles = StyleSheet.create({
  backdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: colors.overlay.MODAL_BACKDROP,
  },
  closeButtonRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    paddingHorizontal: spacing.MD,
    paddingVertical: spacing.XSM,
  },
  closeButton: {
    minWidth: 40,
    minHeight: 40,
    justifyContent: "center",
    alignItems: "flex-end",
  },
  defaultContainer: {
    width: "85%",
    justifyContent: "center",
    marginHorizontal: "auto",
    marginVertical: "auto",
  },
  contentCard: {
    height: "90%",
    backgroundColor: colors.bg.PRIMARY,
    borderRadius: spacing.MD,
    padding: spacing.MD,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
  },
  bottomSheetCardContainer: {
    height: "85%",
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.bg.PRIMARY,
    borderTopLeftRadius: borderRadius.LG,
    borderTopRightRadius: borderRadius.LG,
  },
  topSheetCardContainer: {
    maxHeight: "85%",
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    backgroundColor: colors.bg.PRIMARY,
    borderBottomLeftRadius: borderRadius.LG,
    borderBottomRightRadius: borderRadius.LG,
  },
  leftSheetCardContainer: {
    maxWidth: "85%",
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    backgroundColor: colors.bg.PRIMARY,
    borderTopRightRadius: borderRadius.LG,
    borderBottomRightRadius: borderRadius.LG,
  },
  rightSheetCardContainer: {
    maxWidth: "85%",
    position: "absolute",
    right: 0,
    top: 0,
    bottom: 0,
    backgroundColor: colors.bg.PRIMARY,
    borderTopLeftRadius: borderRadius.LG,
    borderBottomLeftRadius: borderRadius.LG,
  },
  centeredCardContainer: {
    width: "85%",
    maxHeight: "70%",
    marginHorizontal: "auto",
    marginVertical: "auto",
    backgroundColor: colors.bg.PRIMARY,
    borderRadius: borderRadius.MD,
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
  },
  headingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
  },
});

type Variant = "small" | "medium" | "large";

/**
 * This method allows for easy sharing of the styles of the input field,
 * allowing other components to look similar to the input field.
 *
 */
const inputVariantStyles = (variant: Variant, hasIcon: boolean) => {
  const bRadius = variant === "small" ? borderRadius.XXSM : borderRadius.XSM;
  let minHeight = 40;
  let gap = 0;
  let paddingVertical = spacing.XXSM;
  let padH = spacing.SM;
  let typography = typographyStyles.P_SM;

  switch (variant) {
    case "small":
      hasIcon ? (gap = spacing.XSM) : (gap = 0);
      hasIcon ? (padH = spacing.XSM) : (padH = spacing.SM);
      break;
    case "medium":
      minHeight = 56;
      typography = typographyStyles.P_MD;
      paddingVertical = spacing.XSM;
      hasIcon ? (gap = spacing.MD) : (gap = 0);
      hasIcon ? (padH = spacing.SM) : (padH = spacing.MD);
      break;
    case "large":
      minHeight = 72;
      typography = typographyStyles.P_LG;
      paddingVertical = spacing.SM;
      hasIcon ? (gap = spacing.XLG) : (gap = 0);
      hasIcon ? (padH = spacing.MD) : (padH = spacing.XLG);
      break;
    default:
      throw new Error("Invalid variant");
  }

  return StyleSheet.create({
    style: {
      borderRadius: bRadius,
      minHeight,
      gap,
      paddingVertical,
      paddingHorizontal: padH,
      ...typography,
    },
  });
};
