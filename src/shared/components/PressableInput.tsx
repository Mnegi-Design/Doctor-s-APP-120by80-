import {
  Pressable,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

import { colors, spacing } from "design-constants";
import { Typography } from "shared/components";
import { inputVariantStyles } from "shared/styles";

import type { ComponentProps } from "react";

interface PressableInputProps {
  placeholder: string;
  onPress: () => void;
  value?: string;
  icon?: ComponentProps<typeof MaterialIcons>["name"];
  labelText?: string;
  errorMessage?: string;
  style?: StyleProp<ViewStyle>;
  /**
   * Optional boolean to prevent the text from wrapping, this is
   * useful when a long value is being displayed and would overflow
   * causing issues with styling and layout.
   */
  noWrap?: boolean;
}

export function PressableInput({
  placeholder,
  onPress,
  value,
  icon,
  labelText,
  errorMessage,
  style,
  noWrap = false,
}: PressableInputProps) {
  return (
    <>
      <View style={[styles.labelSpacing, styles.containerStretch]}>
        {labelText && (
          <Typography
            variant="P_MD"
            fontWeight="SEMIBOLD"
            color={colors.text.LABEL}
          >
            {labelText}
          </Typography>
        )}
        <Pressable onPress={onPress} style={[styles.button, style]}>
          <View style={styles.inputContainer}>
            <Typography
              variant="P_MD"
              color={value ? colors.text.PRIMARY : colors.text.PLACEHOLDER}
              numberOfLines={noWrap ? 1 : undefined}
            >
              {value || placeholder}
            </Typography>
          </View>
          {icon && (
            <MaterialIcons
              name={icon}
              size={24}
              color={colors.text.ICON}
              accessibilityLabel={`open options for ${placeholder}`}
            />
          )}
        </Pressable>
      </View>
      {errorMessage && (
        <Typography
          color={colors.text.ERROR}
          variant="P_MD"
          fontWeight="REGULAR"
        >
          {errorMessage}
        </Typography>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.bg.PRIMARY,
    borderWidth: 1,
    justifyContent: "space-between",
    borderColor: colors.border.DEFAULT,
    // TODO: This "medium" variant can be made into a prop based on the
    ...inputVariantStyles("medium", true).style,
  },
  inputContainer: {
    flex: 1,
  },
  labelSpacing: {
    gap: spacing.XXSM,
  },
  containerStretch: {
    alignSelf: "stretch",
  },
});
