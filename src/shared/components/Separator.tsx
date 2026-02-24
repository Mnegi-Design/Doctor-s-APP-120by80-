import { spacing } from "design-constants";
import { View } from "react-native";

export function Separator({
  factor = 1,
  orientation = "vertical",
}: {
  orientation?: "vertical" | "horizontal";
  factor?: number;
}) {
  if (orientation === "vertical") {
    return <View style={{ height: spacing.XSM * factor, width: 0 }}></View>;
  }
  return <View style={{ height: 0, width: spacing.XSM * factor }}></View>;
}
