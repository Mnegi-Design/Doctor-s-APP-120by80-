import React, { useState } from "react";
import { Switch } from "react-native";

import { colors } from "design-constants";

interface SwitchButtonProps {
  defaultValue: boolean;
  onToggle: (value: boolean) => void;
  accessibilityLabel?: string;
  disabled?: boolean;
}

export const StyledSwitch = ({
  defaultValue,
  onToggle,
  accessibilityLabel = "switchButton",
  disabled = false,
}: SwitchButtonProps) => {
  const [state, setState] = useState(defaultValue || false);

  const handleChange = () => {
    let newValue = !state;
    setState(newValue);
    onToggle(newValue);
  };

  return (
    <Switch
      disabled={disabled}
      accessibilityLabel={accessibilityLabel}
      trackColor={{ false: colors.bg.SECONDARY, true: colors.bg.BRAND }}
      thumbColor={state ? colors.bg.SECONDARY : colors.bg.PRIMARY}
      ios_backgroundColor={colors.bg.BRAND_LIGHTEST}
      onValueChange={handleChange}
      value={state}
    />
  );
};
