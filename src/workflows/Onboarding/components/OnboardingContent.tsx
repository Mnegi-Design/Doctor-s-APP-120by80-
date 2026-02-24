import {
  View,
  Image,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  type ImageSourcePropType,
  type StyleProp,
} from "react-native";

import { colors, spacing } from "design-constants";
import { Button, Typography } from "shared/components";
import type { ImageStyle } from "expo-image";

type OnboardingContentProps = {
  skipHandler: () => void;
  heading: string;
  subHeading: string;
  isLast?: boolean;
  acCreationHandler: () => void;
  loginHandler: () => void;
  img: ImageSourcePropType;
};

const skipButtonSize = 48;

/**
 * This component renders the entire content based on the props.
 * The isLast prop used to determine if the `Skip` button is to be displayed
 * or not. `isLast` is also used to determine if the actionable section i.e.
 * the buttons for creating an account and login are to be displayed or not.
 *
 * Handlers for the buttons are expected to be passed by the parent to
 * avoid having this component work with navigation.
 *
 * The image, heading and subheading to be rendered are expected to be passed
 * as props.
 *
 */
export function OnboardingContent({
  skipHandler,
  heading,
  subHeading,
  isLast = false,
  acCreationHandler,
  loginHandler,
  img,
}: OnboardingContentProps) {
  const { width } = useWindowDimensions();

  return (
    <View style={{ flex: 1, gap: spacing.MD }}>
      {!isLast ? (
        <SkipButton skipHandler={skipHandler} />
      ) : (
        <View style={{ minHeight: skipButtonSize }}></View>
      )}
      <View style={styles.contentContainer}>
        {img && <Image source={img} style={imageStyles(width)} />}
        <Typography align="center" variant="H_MD" fontWeight="BOLD">
          {heading}
        </Typography>
        <Typography align="center" variant="P_MD" fontWeight="REGULAR">
          {subHeading}
        </Typography>
      </View>
      {isLast && ActionableSection({ loginHandler, acCreationHandler })}
    </View>
  );
}

function ActionableSection({
  loginHandler,
  acCreationHandler,
}: {
  loginHandler: () => void;
  acCreationHandler: () => void;
}) {
  return (
    <View>
      <View style={{ marginVertical: spacing.MD }}>
        <Button onPress={acCreationHandler} label="Create Account" />
      </View>
      <Pressable onPress={loginHandler}>
        <View style={styles.loginOptionContainer}>
          <Typography variant="P_MD">Already have an account? </Typography>
          <Typography
            variant="P_MD"
            style={{ textDecorationLine: "underline" }}
          >
            Login
          </Typography>
        </View>
      </Pressable>
    </View>
  );
}

/**
 * This is custom skip button implementation required for a one off
 * implementation as the background color on press is not required here
 * for skip button presently.
 */
function SkipButton({ skipHandler }: { skipHandler: () => void }) {
  return (
    <View style={styles.skipRow}>
      <Pressable
        onPress={skipHandler}
        style={({ pressed }) => ({
          opacity: pressed ? 0.6 : 1,
          justifyContent: "center",
        })}
        accessibilityLabel="Skip"
      >
        <View style={styles.skipButtonContainer}>
          <Typography
            variant="P_MD"
            color={colors.text.BRAND}
            fontWeight="SEMIBOLD"
          >
            Skip
          </Typography>
        </View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  contentContainer: {
    alignItems: "center",
    gap: spacing.MD,
  },
  loginOptionContainer: {
    justifyContent: "center",
    flexDirection: "row",
    gap: spacing.XSM,
  },
  skipRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
  },
  // This has custom styling for easier reach
  // on the top right
  skipButtonContainer: {
    minHeight: skipButtonSize,
    minWidth: skipButtonSize,
    // this should align with the screen padding actually
    marginRight: -1 * spacing.MD,
    paddingRight: spacing.MD,
    alignItems: "center",
    justifyContent: "center",
  },
});

const imageStyles = (width: number) =>
  ({
    width: width - 2 * spacing.XLG,
    height: width - 2 * spacing.XLG,
    alignSelf: "center",
  } satisfies StyleProp<ImageStyle>);
