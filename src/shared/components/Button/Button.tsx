import React, { type ComponentProps } from "react";
import {
  View,
  Pressable,
  StyleSheet,
  type StyleProp,
  type ViewStyle,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { Typography } from "../Typography";
import { typographyStyles } from "shared/styles";
import { colors, borderRadius, spacing } from "design-constants";

type ButtonSize = "small" | "medium" | "large";
type ButtonVariant = "filled" | "outline" | "tonal" | "text";
type IconNames = ComponentProps<typeof MaterialCommunityIcons>["name"];

interface ButtonProps extends ComponentProps<typeof Pressable> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  onPress?: () => void;
  label?: string;
  children?: React.ReactNode;
  leftIcon?: IconNames;
  rightIcon?: IconNames;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export const Button: React.FC<ButtonProps> = ({
  variant = "filled",
  size = "medium",
  disabled = false,
  onPress = () => {},
  label,
  leftIcon,
  rightIcon,
  accessibilityLabel,
  style,
  ...restProps
}) => {
  const hasIcon = leftIcon !== undefined || rightIcon !== undefined;
  const sizeSt = sizeStyles(size, variant, hasIcon);
  const fontProps = fontStyles(size, variant, disabled);
  const iconSize = size === "large" ? 24 : 16;

  return (
    <Pressable
      style={({ pressed }) => [
        sizeSt.style,
        variantStyles(variant, disabled, pressed).style,
        style,
        pressed && !disabled ? { opacity: 0.8 } : {},
      ]}
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={accessibilityLabel || label}
      {...restProps}
    >
      {leftIcon && (
        <MaterialCommunityIcons
          name={leftIcon}
          size={iconSize}
          color={fontProps.color}
        />
      )}
      <View style={fontContainer.style}>
        <Typography {...fontProps}>{label || restProps.children}</Typography>
      </View>
      {rightIcon && (
        <MaterialCommunityIcons
          name={rightIcon}
          size={iconSize}
          color={fontProps.color}
        />
      )}
    </Pressable>
  );
};

const variantStyles = (
  buttonV: ButtonVariant,
  disabled: boolean,
  pressed: boolean
) => {
  type Color = (typeof colors.bg)[keyof typeof colors.bg];
  let bgColor: undefined | Color = undefined;
  let borderColor: undefined | Color = undefined;
  let borderWidth = 0;
  switch (buttonV) {
    case "filled":
      bgColor = colors.bg.BRAND;
      if (disabled) {
        bgColor = colors.bg.DISABLED;
      }
      break;
    case "outline":
      borderWidth = 1;
      borderColor = colors.border.DEFAULT;
      if (pressed) {
        bgColor = colors.bg.BRAND_PRESSED;
      }
      if (disabled) {
        borderColor = colors.border.DISABLED;
      }
      break;
    case "tonal":
      bgColor = colors.bg.BRAND_SECONDARY;
      if (disabled) {
        bgColor = colors.bg.SECONDARY_DISABLED;
      }
      break;
    case "text":
      if (pressed) {
        bgColor = colors.bg.BRAND_PRESSED;
      }
      break;
    default:
      throw new Error("Invalid variant");
  }
  return StyleSheet.create({
    style: {
      borderWidth,
      borderColor,
      backgroundColor: bgColor,
    },
  });
};

const fontStyles = (
  size: ButtonSize,
  buttonV: ButtonVariant,
  disabled: boolean
): ComponentProps<typeof Typography> => {
  let variant: keyof typeof typographyStyles = "P_SM";
  switch (size) {
    case "small":
      break;
    case "medium":
      variant = "P_MD";
      break;
    case "large":
      variant = "P_LG";
      break;
    default:
      throw new Error("Invalid size");
  }
  let color = colors.text.WHITE;
  if (disabled) {
    color = colors.text.DISABLED;
  }
  switch (buttonV) {
    case "filled":
      break;
    case "outline":
      color = colors.text.BRAND;
      break;
    case "tonal":
      color = colors.text.SECONDARY_DEFAULT;
      if (disabled) {
        color = colors.text.SECONDARY_DISABLED;
      }
      break;
    case "text":
      color = colors.text.BRAND;
      if (disabled) {
        color = colors.text.DISABLED;
      }
      break;
    default:
      throw new Error("Invalid variant");
  }
  return {
    variant,
    color,
    fontWeight: "SEMIBOLD",
  };
};

const sizeStyles = (
  size: ButtonSize,
  variant: ButtonVariant,
  hasIcon: boolean
) => {
  let minHeight = 40;
  let paddingHorizontal = hasIcon ? spacing.SM : spacing.MD;
  let paddingVertical = 0;
  let gap = hasIcon ? spacing.XXSM : 0;
  let bRadius = borderRadius.XSM;
  switch (size) {
    case "small":
      if (variant === "text") {
        paddingHorizontal = 8;
      }
      break;
    case "medium":
      minHeight = 48;
      paddingHorizontal = hasIcon ? spacing.MD : spacing.XLG;
      gap = hasIcon ? spacing.XSM : 0;
      if (variant === "text") {
        paddingHorizontal = spacing.MD;
      }
      bRadius = borderRadius.SM;
      break;
    case "large":
      minHeight = 64;
      paddingHorizontal = hasIcon ? spacing.HG : spacing.XLG;
      gap = hasIcon ? spacing.XSM : 0;
      if (variant === "text") {
        paddingHorizontal = spacing.MD;
      }
      bRadius = borderRadius.MD;
      break;
    default:
      throw new Error("Invalid size");
  }

  return StyleSheet.create({
    style: {
      minHeight,
      paddingHorizontal,
      paddingVertical,
      gap,
      borderRadius: bRadius,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
    },
  });
};

const fontContainer = StyleSheet.create({
  style: {
    flexShrink: 1,
    alignItems: "center",
    justifyContent: "center",
  },
});
