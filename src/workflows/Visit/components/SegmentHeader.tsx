import { useCallback, useEffect, useState } from "react";
import { Pressable, View, StyleSheet } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

import { Button, Typography } from "shared/components";
import { typographyStyles } from "shared/styles";
import { colors, spacing } from "design-constants";

type ButtonProps = {
  buttonLabel?: string;
  buttonIcon?: React.ComponentProps<typeof Button>["rightIcon"];
  buttonHandler?: () => void;
  showButton?: boolean;
};

type SegmentHeaderProps = {
  infoMessage?: string;
  headingText: string;
  visibilityDuration?: number;
} & ButtonProps;

export function SegmentHeader({
  infoMessage,
  headingText,
  visibilityDuration = 5000,
  showButton = false,
  ...props
}: SegmentHeaderProps) {
  const [helpVisible, setHelpVisible] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setHelpVisible(false), visibilityDuration);

    return () => clearTimeout(t);
  }, [helpVisible]);

  const showHelp = useCallback(() => setHelpVisible(true), []);

  // This is kept to ensure that the styling is consistent with the
  // design system components instead of using the actual values directly
  const heading = "H_MD";
  const headingSize = typographyStyles[heading].lineHeight;
  const iconSize = typographyStyles[heading].fontSize;

  return (
    <View style={styles.container}>
      <View style={styles.headingContainer}>
        <Typography variant={heading} color={colors.text.BRAND_LIGHT}>
          {headingText}
        </Typography>
      </View>
      <View style={styles.buttonsContainer}>
        {infoMessage && (
          <Pressable
            accessibilityLabel="more info"
            accessibilityRole="button"
            accessibilityHint="Displays additional information about this section"
            style={styles.infoButton}
            onPress={showHelp}
          >
            <MaterialIcons
              name="info-outline"
              size={iconSize}
              color={colors.text.ICON}
            />
          </Pressable>
        )}
        {showButton && (
          <View>
            <Button
              variant="text"
              label={props.buttonLabel}
              size="medium"
              rightIcon={props.buttonIcon}
              onPress={props.buttonHandler}
            />
          </View>
        )}
      </View>
      {helpVisible && (
        <View style={[styles.infoTextContainer, { top: headingSize + 2 }]}>
          <Typography
            variant="L_SM"
            fontWeight="MEDIUM"
            color={colors.text.WHITE}
          >
            {infoMessage}
          </Typography>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headingContainer: {
    flexGrow: 1,
    justifyContent: "center",
    minHeight: 48, // TODO: Make this dynamic based on the size of the
    // button, 48 comes from the button size "medium" being used in
    // the props.showButton
  },
  buttonsContainer: {
    flexDirection: "row",
    gap: spacing.XXSM,
  },
  infoTextContainer: {
    backgroundColor: colors.overlay.TEXT_BACKDROP,
    position: "absolute",
    left: spacing.XSM,
    right: spacing.XSM,
    padding: spacing.XSM,
    zIndex: 5,
  },
  infoButton: {
    minHeight: 40,
    minWidth: 40,
    alignItems: "center",
    justifyContent: "center",
  },
});
