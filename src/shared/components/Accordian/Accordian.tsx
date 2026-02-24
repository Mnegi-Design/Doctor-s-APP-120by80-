import React, { useRef, useState } from "react";
import {
  View,
  LayoutAnimation,
  StyleSheet,
  // TODO: Change this to Animated from react-native-reanimated
  Animated,
  Pressable,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors, borderRadius, spacing } from "design-constants";
import { Typography } from "../Typography";

/**
 * Configuration for the accordion animation
 */
export const toggleAnimation = {
  duration: 300,
  update: {
    duration: 300,
    type: LayoutAnimation.Types.easeInEaseOut,
    property: LayoutAnimation.Properties.opacity,
  },
  delete: {
    duration: 200,
    type: LayoutAnimation.Types.easeInEaseOut,
    property: LayoutAnimation.Properties.opacity,
  },
};

interface AccordionProps {
  /** The main title displayed in the accordion header */
  title: string;
  /** Optional subtitle displayed next to the title */
  subTitle?: string;
  /** Content to be shown when accordion is expanded */
  children: React.ReactNode;
  /** Whether the accordion should be expanded by default */
  initExpanded?: boolean;
  /** Whether the accordion can be interacted with */
  disabled?: boolean;
}

/**
 * Accordion component that can expand/collapse to show/hide content
 *
 * @example
 * ```tsx
 * <Accordion title="Section 1" initExpanded={true}>
 *   <Text>Content goes here</Text>
 * </Accordion>
 * ```
 */
export const Accordion = ({
  title,
  subTitle,
  children,
  initExpanded = false,
  disabled = false,
}: AccordionProps) => {
  const [expanded, setExpanded] = useState(initExpanded);
  const transitionRef = useRef(new Animated.Value(0)).current;

  const handleToggle = () => {
    const config = {
      duration: 300,
      toValue: expanded ? 0 : 1,
      useNativeDriver: true,
    };
    Animated.timing(transitionRef, config).start();
    LayoutAnimation.configureNext(toggleAnimation);
    setExpanded(!expanded);
  };

  return (
    <View style={styles.container}>
      <AccordionHeader
        title={title}
        subTitle={subTitle}
        expanded={expanded}
        disabled={disabled}
        onToggle={handleToggle}
        transitionRef={transitionRef}
      />
      {expanded && <Animated.View>{children}</Animated.View>}
    </View>
  );
};

interface AccordionHeaderProps {
  title: string;
  subTitle?: string;
  expanded: boolean;
  disabled: boolean;
  onToggle: () => void;
  transitionRef: Animated.Value;
}

/**
 * Header section of the accordion containing the title, subtitle, and toggle button
 */
const AccordionHeader = ({
  title,
  subTitle,
  expanded,
  disabled,
  onToggle,
  transitionRef,
}: AccordionHeaderProps) => {
  const arrowTransform = transitionRef.interpolate({
    inputRange: [0, 1],
    outputRange: ["90deg", "90deg"],
  });

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onToggle}
      disabled={disabled}
      accessibilityState={{ expanded }}
    >
      <View style={[styles.titleContainer, expanded && styles.bottomBorder]}>
        <View style={styles.titleWrapper}>
          <Typography variant="H_XXSM" fontWeight="MEDIUM">
            {title}
          </Typography>
        </View>
        {subTitle ? (
          <Typography variant="L_LG" fontWeight="REGULAR">
            {subTitle}
          </Typography>
        ) : (
          <Animated.View style={{ transform: [{ rotateZ: arrowTransform }] }}>
            <MaterialCommunityIcons
              name={expanded ? "chevron-left" : "chevron-down"}
              size={16}
              color={colors.text.PRIMARY}
            />
          </Animated.View>
        )}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: borderRadius.XSM,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border.DEFAULT,
  },
  bottomBorder: {
    borderBottomColor: colors.border.DEFAULT,
    borderBottomWidth: 1,
  },
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.bg.SECONDARY,
    padding: spacing.SM,
  },
  titleWrapper: {
    flex: 1,
    flexGrow: 1,
  },
});
