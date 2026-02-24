import { View, type StyleProp, type ViewStyle } from "react-native";
import { Typography } from "./Typography";
import { colors } from "design-constants";

/**
 * A component that displays a label and a value in a vertical layout.
 * This is a simple wrapper component to ensure consistent styling when
 * presenting a key-value pair in a vertical layout.
 *
 * This is generally used in the design system when presenting metadata.
 */
export function VerticalLabelValue({
  label,
  value,
  style,
}: {
  label: string;
  value: string;
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={style}>
      <Typography
        variant="L_SM"
        fontWeight="SEMIBOLD"
        color={colors.text.PLACEHOLDER}
      >
        {label}
      </Typography>
      <Typography variant="L_SM" fontWeight="MEDIUM">
        {value}
      </Typography>
    </View>
  );
}
