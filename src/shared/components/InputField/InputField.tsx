import {
  ComponentProps,
  useCallback,
  useState,
  type FC,
  type JSX,
} from "react";
import {
  StyleSheet,
  TextInput,
  View,
  type TextInputProps,
  type TextStyle,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { colors, spacing } from "design-constants";
import { inputVariantStyles, typographyStyles } from "shared/styles";

import { Typography } from "../Typography";

type Variant = "small" | "medium" | "large";
type IconVariant = ComponentProps<typeof MaterialCommunityIcons>["name"];

interface InputProps extends TextInputProps {
  variant: Variant;
  onChangeText: (text: string) => void;
  id: string;
  labelText?: string;
  defaultValue?: string;
  placeholder?: string;
  leftIcon?: JSX.Element | IconVariant;
  rightIcon?: JSX.Element | IconVariant;
  isSecureTextEntry?: boolean;
  errorMessage?: string;
  additionalStyles?: TextStyle;
}

/**
 * both label and error messages follow the same typography map
 */
const labelTypographyMap: Record<Variant, keyof typeof typographyStyles> = {
  small: "P_SM",
  medium: "P_MD",
  large: "P_LG",
};

export const InputField: FC<InputProps> = ({
  id,
  variant,
  defaultValue,
  onChangeText,
  placeholder,
  labelText,
  leftIcon,
  rightIcon,
  errorMessage,
  isSecureTextEntry = false,
  additionalStyles,
  ...restProps
}) => {
  const [isFocused, setIsFocused] = useState(restProps.autoFocus || false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const hasIcon = leftIcon !== undefined || rightIcon !== undefined;
  const iconSize = variant === "small" ? 16 : 24;

  // this is to ensure correct behavior if user is only sending multiline
  if (restProps.multiline && restProps.textAlignVertical === undefined) {
    restProps.textAlignVertical = "top";
  }

  const getBorderColor = useCallback(() => {
    if (errorMessage) return colors.border.ERROR;
    if (isFocused) return colors.border.BRAND;
    return colors.border.DEFAULT;
  }, [errorMessage, isFocused]);

  const variantStyle = inputVariantStyles(variant, hasIcon).style;

  return (
    <>
      <View style={[styles.labelSpacing, styles.containerStretch]}>
        {labelText && (
          <Typography
            variant={labelTypographyMap[variant]}
            fontWeight="SEMIBOLD"
            color={colors.text.LABEL}
          >
            {labelText}
          </Typography>
        )}
        <View
          style={[
            styles.inputWrapper,
            variantStyle,
            { borderColor: getBorderColor() },
          ]}
        >
          {leftIcon && renderIcon(leftIcon, iconSize)}
          <TextInput
            onChangeText={onChangeText}
            accessibilityLabel={labelText || id}
            {...(defaultValue && { defaultValue })}
            placeholder={placeholder}
            placeholderTextColor={colors.text.PLACEHOLDER}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            selectionColor={colors.bg.BRAND}
            secureTextEntry={isSecureTextEntry && !isPasswordVisible}
            style={{
              ...styles.input,
              fontFamily: variantStyle.fontFamily,
              fontSize: variantStyle.fontSize,
              color: colors.text.PRIMARY,
              ...additionalStyles,
            }}
            {...restProps}
          />
          {rightIcon && !isSecureTextEntry && renderIcon(rightIcon, iconSize)}
          {isSecureTextEntry && (
            <MaterialCommunityIcons
              name={isPasswordVisible ? "eye-outline" : "eye-off-outline"}
              aria-label={`password visbility toggle`}
              onPress={() => setIsPasswordVisible(!isPasswordVisible)}
              size={iconSize}
              color={colors.text.ICON}
            />
          )}
        </View>
      </View>
      {errorMessage && (
        <Typography
          color={colors.text.ERROR}
          variant={labelTypographyMap[variant]}
          fontWeight="REGULAR"
        >
          {errorMessage}
        </Typography>
      )}
    </>
  );
};

/**
 * If providing an icon, the size and color of the icon should be set as
 * well in it's props, for color the default colors is colors.text.ICON
 */
function renderIcon(icon: JSX.Element | IconVariant, iconSize: number) {
  if (typeof icon !== "string") {
    return icon;
  }
  return (
    <MaterialCommunityIcons
      name={icon as IconVariant}
      size={iconSize}
      color={colors.text.ICON}
    />
  );
}

const styles = StyleSheet.create({
  labelSpacing: {
    gap: spacing.XXSM,
  },
  containerStretch: {
    alignSelf: "stretch",
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.bg.PRIMARY,
    borderWidth: 1,
  },
  input: {
    flex: 1,
    textAlign: "left",
    textAlignVertical: "center",
  },
});
