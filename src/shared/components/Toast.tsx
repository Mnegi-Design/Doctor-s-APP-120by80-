import Toast, {
  BaseToast,
  ErrorToast,
  InfoToast,
} from "react-native-toast-message";

import { colors, FONTS, spacing } from "design-constants";
import { typographyStyles } from "shared/styles";

import type { ComponentProps } from "react";

const toastConfig: ComponentProps<typeof Toast>["config"] = {
  success: (props) => (
    <BaseToast
      {...props}
      style={{
        borderLeftColor: colors.border.GRADIENT_2_END,
        backgroundColor: colors.bg.TOAST,
        width: "85%",
      }}
      text1Style={{
        ...typographyStyles.L_MD,
        fontFamily: FONTS.WORK_SANS_SEMIBOLD,
        color: colors.text.LABEL,
      }}
      text2Style={{
        ...typographyStyles.P_SM,
        fontFamily: FONTS.WORK_SANS_REGULAR,
        color: colors.text.PRIMARY,
      }}
      text2NumberOfLines={2}
    />
  ),
  error: (props) => (
    <ErrorToast
      {...props}
      style={{
        borderLeftColor: colors.border.GRADIENT_2_END,
        backgroundColor: colors.bg.TOAST,
        width: "85%",
      }}
      text1Style={{
        ...typographyStyles.L_MD,
        fontFamily: FONTS.WORK_SANS_SEMIBOLD,
        color: colors.text.LABEL,
      }}
      text2Style={{
        ...typographyStyles.P_SM,
        fontFamily: FONTS.WORK_SANS_REGULAR,
        color: colors.text.PRIMARY,
      }}
      text2NumberOfLines={2}
    />
  ),
  info: (props) => (
    <InfoToast
      {...props}
      style={{
        borderLeftColor: colors.border.GRADIENT_2_END,
        backgroundColor: colors.bg.TOAST,
        width: "85%",
      }}
      text1Style={{
        ...typographyStyles.L_MD,
        fontFamily: FONTS.WORK_SANS_SEMIBOLD,
        color: colors.text.LABEL,
      }}
      text2Style={{
        ...typographyStyles.P_SM,
        fontFamily: FONTS.WORK_SANS_REGULAR,
        color: colors.text.PRIMARY,
      }}
      text2NumberOfLines={2}
    />
  ),
};

export function StyledToast() {
  // TODO: Update to use this once the SafeAreaProvider is wrapping
  // the entire app stack appropriately
  // const insets = useSafeAreaInsets();
  return (
    <Toast
      config={toastConfig}
      visibilityTime={3000}
      position="top"
      topOffset={70}
    />
  );
}

// To have a cleaner import in the workflows and to
// indicate that the Toast component being used has been
// configured with the custom styles it is being imported
// from this file
export { Toast };
