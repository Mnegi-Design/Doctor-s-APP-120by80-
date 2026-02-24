/**
 * This is also an internal component, it is used to show a confirmation modal
 */

import { colors } from "design-constants";
import { View, StyleSheet } from "react-native";

import { Typography, Button } from "shared/components";
import { modalStyles } from "shared/styles";

/**
 * This is actually to be revised according to the design system, this is
 * copied from the patient application presently.
 */
export function _ConfirmationModal({
  primaryAction,
  primaryActionText,
  secondaryAction,
  secondaryActionText,
  mainText,
}: {
  primaryAction: () => void;
  primaryActionText: string;
  secondaryAction: () => void;
  secondaryActionText?: string;
  mainText: { title: string; description: string };
}) {
  return (
    <View
      style={[
        modalStyles.backdrop,
        {
          justifyContent: "center",
          alignItems: "center",
        },
      ]}
    >
      <View
        style={{
          backgroundColor: colors.bg.PRIMARY,
          padding: 20,
          maxWidth: "85%",
          maxHeight: "55%",
          borderRadius: 10,
          gap: 16,
        }}
      >
        <Typography variant="H_SM" accessibilityRole="header">
          {mainText.title}
        </Typography>
        <Typography variant="P_MD" accessibilityLabel={mainText.description}>
          {mainText.description}
        </Typography>

        <View
          style={{
            flexDirection: "row",
            gap: 12,
            justifyContent: "space-between",
          }}
        >
          {secondaryActionText && (
            <View style={{ flex: 1 }}>
              <Button
                onPress={secondaryAction}
                variant="outline"
                label={secondaryActionText}
                size="medium"
              />
            </View>
          )}
          <View style={{ flex: 1 }}>
            <Button
              onPress={primaryAction}
              variant="filled"
              label={primaryActionText}
              size="medium"
            />
          </View>
        </View>
      </View>
    </View>
  );
}
