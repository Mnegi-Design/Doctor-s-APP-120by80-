import React, { useState } from "react";
import {
  View,
  Pressable,
  StyleSheet,
  ViewStyle,
  StyleProp,
  TextStyle,
} from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

import { borderRadius, colors, spacing } from "design-constants";
import { Typography } from "./Typography";

interface CheckboxProps {
  label: string;
  defaultChecked?: boolean;
  onPress: (checked: boolean) => void;
  variant?: "default" | "disabled";
  labelOrientation?: keyof typeof textOrientation;
  icon?: "check" | "close";
  accessibilityLabel?: string;
  labelType?: "secondary";
}

export function Checkbox({
  label,
  defaultChecked = false,
  onPress,
  variant = "default",
  labelOrientation = "horizontal",
  icon = "check",
  ...restProps
}: CheckboxProps) {
  const isDisabled = variant === "disabled";
  const [isChecked, setIsChecked] = useState(defaultChecked);

  const handlePress = () => {
    if (isDisabled) return;

    const newCheckedState = !isChecked;
    setIsChecked(newCheckedState);
    onPress(newCheckedState);
  };

  const backgroundColor =
    icon === "check" ? colors.bg.CHECKBOX_CHECKED : colors.bg.ERROR;

  return (
    <Pressable
      style={[style.container, style[labelOrientation]]}
      accessibilityLabel={restProps.accessibilityLabel}
      onPress={handlePress}
      disabled={isDisabled}
      {...restProps}
    >
      <View
        style={[
          style.box,
          isChecked && { ...style.checked, backgroundColor: backgroundColor },
          isDisabled && style.disabled,
        ]}
      >
        {isChecked && (
          <MaterialIcons name={icon} size={32} color={colors.text.WHITE} />
        )}
      </View>
      {label && (
        <View style={{ flex: 1 }}>
          <Typography
            variant={restProps.labelType === "secondary" ? "P_SM" : "P_MD"}
            fontWeight={
              restProps.labelType === "secondary" ? "REGULAR" : "MEDIUM"
            }
            color={isDisabled ? colors.text.DISABLED : colors.text.PRIMARY}
          >
            {label}
          </Typography>
        </View>
      )}
    </Pressable>
  );
}

const textOrientation = {
  horizontal: {
    flexDirection: "row",
    gap: spacing.XSM,
    width: "100%",
  },
  vertical: {
    flexDirection: "column",
    gap: 0,
  },
} satisfies Record<string, ViewStyle>;

const style = StyleSheet.create({
  container: {
    justifyContent: "center",
    alignItems: "center",
    minHeight: 40,
    minWidth: 40,

    // borderWidth: 1,
    // borderColor: "red",
  },
  box: {
    borderRadius: borderRadius.XSM,
    borderColor: colors.border.DEFAULT,
    borderWidth: 1.5,
    width: 32,
    height: 32,
  },
  checked: {
    borderWidth: 0,
  },
  disabled: {
    backgroundColor: colors.bg.DISABLED,
    borderColor: colors.border.DISABLED,
  },
  ...textOrientation,
});
