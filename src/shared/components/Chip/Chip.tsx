import React, { ComponentProps, useState } from "react";
import { TouchableOpacity, View, StyleSheet, Pressable } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

import { colors, borderRadius, spacing } from "design-constants";
import { Typography } from "../Typography";

interface BaseProps {
  label: string;
  rightIcon?: ComponentProps<typeof MaterialIcons>["name"];
  leftIcon?: ComponentProps<typeof MaterialIcons>["name"];
  leftIconAccessibilityLabel?: string;
  rightIconAccessibilityLabel?: string;
}

interface StaticChipProps extends BaseProps, ComponentProps<typeof View> {
  state: Exclude<keyof typeof stateStyle, "checked" | "unchecked">;
}

type ClickableStates = Exclude<keyof typeof stateStyle, "success" | "disabled">;

interface ClickableChipProps
  extends BaseProps,
    ComponentProps<typeof TouchableOpacity> {
  state: ClickableStates;
  onClick: (arg0: ClickableStates) => void;
  onPress?: never; // this is done to avoid incorrect usage
  accessibilityLabel?: string;
}

export const StaticChip = ({
  label,
  rightIcon,
  leftIcon,
  leftIconAccessibilityLabel,
  rightIconAccessibilityLabel,
  state,
  style,
  ...restProps
}: StaticChipProps) => {
  return (
    <View
      style={[
        styles.border,
        styles.static,
        styles.container,
        styles[state],
        style,
      ]}
      {...restProps}
    >
      {leftIcon && (
        <MaterialIcons
          name={leftIcon}
          size={16}
          color={stateStyle[state].iconColor}
          accessibilityLabel={leftIconAccessibilityLabel}
        />
      )}
      <Typography variant="L_MD" fontWeight="MEDIUM">
        {label}
      </Typography>
      {rightIcon && (
        <MaterialIcons
          name={rightIcon}
          size={16}
          color={stateStyle[state].iconColor}
          accessibilityLabel={rightIconAccessibilityLabel}
        />
      )}
    </View>
  );
};

export const Chip: React.FC<ClickableChipProps> = ({
  label,
  onClick,
  state,
  leftIcon,
  rightIcon,
  leftIconAccessibilityLabel,
  rightIconAccessibilityLabel,
  style,
  ...restProps
}) => {
  const isChecked = state === "checked";
  const showRightIcon = isChecked && rightIcon;
  const showLeftIcon = isChecked && leftIcon;

  const handleClick = () => {
    const next = state === "checked" ? "unchecked" : "checked";
    onClick(next);
  };
  return (
    <Pressable
      style={({ pressed }) => [
        styles.container,
        styles.clickable,
        styles.border,
        styles[state],
        { opacity: pressed ? 0.8 : 1 },
        style,
      ]}
      onPress={handleClick}
      accessibilityRole={restProps.disabled ? "none" : "button"}
      {...restProps}
    >
      {showLeftIcon && (
        <MaterialIcons
          name={leftIcon}
          size={16}
          color={styles[state].iconColor}
          accessibilityLabel={leftIconAccessibilityLabel}
        />
      )}
      <Typography
        variant="L_MD"
        fontWeight="MEDIUM"
        // this is required as the color should change based on the state
        color={stateStyle[state].textColor}
      >
        {label}
      </Typography>
      {showRightIcon && (
        <MaterialIcons
          name={rightIcon}
          size={16}
          color={stateStyle[state]?.iconColor}
          accessibilityLabel={rightIconAccessibilityLabel}
        />
      )}
    </Pressable>
  );
};

interface ChipSetProps {
  data: (Omit<ClickableChipProps, "state"> & {
    label: string;
    onClick: (state: ClickableStates) => void;
    initState?: ClickableStates;
  })[];
}

export function ChipSet({ data }: ChipSetProps) {
  const [selected, setSelected] = useState<ClickableStates[]>(() =>
    data.map((item) => item.initState || "unchecked")
  );

  const clickHandler = (index: number) => {
    return (newState: ClickableStates) => {
      setSelected((prev) =>
        prev.map((_, i) => (i === index ? newState : "unchecked"))
      );
      data[index].onClick(newState);
    };
  };

  return data.map((item, index) => (
    <Chip
      {...item}
      onClick={clickHandler(index)}
      state={selected[index]}
      key={index}
    />
  ));
}

const variantStyles = {
  static: {
    paddingVertical: spacing.XXSM,
  },
  clickable: {
    paddingVertical: spacing.XSM,
  },
} as const;

const stateStyle = {
  success: {
    backgroundColor: colors.bg.BRAND_SECONDARY,
    borderColor: colors.border.DEFAULT,
    textColor: colors.text.BRAND,
    iconColor: colors.text.BRAND,
  },
  disabled: {
    backgroundColor: colors.bg.DISABLED,
    borderColor: colors.border.DISABLED,
    textColor: colors.text.PRIMARY,
    iconColor: colors.text.ICON,
  },
  unchecked: {
    backgroundColor: colors.bg.PRIMARY,
    borderColor: colors.border.DEFAULT,
    textColor: colors.text.PRIMARY,
    iconColor: colors.text.ICON,
  },
  checked: {
    backgroundColor: colors.bg.BRAND,
    borderColor: colors.border.BRAND,
    textColor: colors.text.WHITE,
    iconColor: colors.text.WHITE,
  },
} as const;

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignSelf: "flex-start",
    paddingHorizontal: spacing.XSM,
    alignItems: "center",
    gap: spacing.XXSM,
  },
  border: {
    borderWidth: 0.75,
    borderRadius: borderRadius.XXSM,
  },
  ...variantStyles,
  ...stateStyle,
});
