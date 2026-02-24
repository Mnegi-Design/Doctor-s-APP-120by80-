import { StyleSheet, View } from "react-native";
import { colors, spacing } from "design-constants";
import { Button, Typography } from "shared/components";

/**
 * A card component that can be used to display content in a card format.
 * This is a wrapper component which is intended to be used within this module
 * and is not to be exported outside the PatientReview module. This component
 * should not be used directly in any of the screens, instead the components
 * should be composed using this and then exported for use in screens.
 *
 * For variations in layout within the content of the card, the composition
 * being done with these is expected to handle/address those variations. This
 * component and it's associated components Heading, SubHeading, Content and
 * Footer are expected to be used as wrappers which provide the default styling
 * and basic layout.
 *
 * If no SubHeading is being used then leverage the default styles as shown in
 * the second example below.
 *
 * @example
 * <Card>
 *  <Heading>Heading</Heading>
 *  <SubHeading>SubHeading</SubHeading>
 *  <Content>Content</Content>
 *  <Footer secondaryText="Secondary Text" buttonLabel="Button Label" buttonHandler={() => {}} />
 * </Card>
 *
 * @example
 * <Card>
 *  <Heading>Heading</Heading>
 *  <View style={styles.noSubheading}>
 *    <Content>Content</Content>
 *  </View>
 *  <Footer secondaryText="Secondary Text" buttonLabel="Button Label" buttonHandler={() => {}} />
 * </Card>
 */
export function Card({ children }: { children: React.ReactNode }) {
  return <View style={{ flex: 1, alignSelf: "stretch" }}>{children}</View>;
}

/**
 * Review notes of Card component before using this component
 */
export function Heading({ children }: { children: React.ReactNode }) {
  return (
    <Typography
      variant="H_MD"
      fontWeight="BOLD"
      color={colors.text.BRAND_LIGHT}
    >
      {children}
    </Typography>
  );
}

/**
 * Review notes of Card component before using this component
 */
export function SubHeading({ children }: { children: React.ReactNode }) {
  return (
    <View style={{ alignItems: "flex-end" }}>
      <Typography
        variant="L_SM"
        fontWeight="SEMIBOLD"
        color={colors.text.PLACEHOLDER}
      >
        {children}
      </Typography>
    </View>
  );
}

/**
 * Review notes of Card component before using this component
 */
export function Content({ children }: { children: React.ReactNode }) {
  return (
    <Typography variant="P_MD" color={colors.text.PRIMARY}>
      {children}
    </Typography>
  );
}

/**
 * Review notes of Card component before using this component
 */
export function Footer({
  secondaryText,
  buttonLabel,
  buttonHandler,
}: {
  secondaryText?: string;
  buttonLabel?: string;
  buttonHandler?: () => void;
}) {
  return (
    <View style={styles.footerContainer}>
      {secondaryText && (
        <View style={styles.textContainer}>
          <Typography
            variant="P_MD"
            fontWeight="REGULAR"
            color={colors.text.PLACEHOLDER}
          >
            {secondaryText}
          </Typography>
        </View>
      )}
      {buttonLabel && (
        <View style={styles.rowEndPlacement}>
          <Button variant="text" size="small" onPress={buttonHandler}>
            {buttonLabel}
          </Button>
        </View>
      )}
    </View>
  );
}

export const styles = StyleSheet.create({
  noSubheading: {
    paddingTop: spacing.XSM,
  },
  rowEndPlacement: {
    flexGrow: 1,
    flexShrink: 1,
    flexDirection: "row-reverse",
  },
  textContainer: {
    flexGrow: 1,
  },
  footerContainer: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: spacing.XXSM,
  },
});
