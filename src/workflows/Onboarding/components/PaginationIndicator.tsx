import { View, StyleSheet } from "react-native";

import { borderRadius, colors, spacing } from "design-constants";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
}

const INDICATOR_SIZE = 8;

/**
 * This component renders pagination indicators, typically used in onboarding
 * screens.
 * It displays a series of dots representing each page, highlighting the
 * current page.
 *
 * The `currentPage` prop indicates the index of the current page (starting
 * from 0), and `totalPages` determines the total number of pages.
 *
 * The parent component will be responsible for handling the logic to update
 * the current page and pass the appropriate props to this component.
 *
 * For more complex use cases where number of pages is more than the dots to
 * be shown the parent component should apply their custom logic and pass the
 * appropriate props.
 *
 */
export function PaginationIndicator({
  currentPage,
  totalPages,
}: PaginationProps) {
  const indicators = Array.from({ length: totalPages }, (_, index) => index);
  return (
    <View style={styles.container}>
      {indicators.map((_, index) => (
        <View
          key={index}
          style={[
            styles.indicator,
            currentPage === index && styles.activeIndicator,
          ]}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: spacing.XXSM,
  },
  indicator: {
    height: INDICATOR_SIZE,
    width: INDICATOR_SIZE,
    backgroundColor: colors.text.ICON,
    borderRadius: borderRadius.FULL,
    opacity: 0.5,
  },
  activeIndicator: {
    backgroundColor: colors.bg.BRAND,
    width: 2 * INDICATOR_SIZE,
    opacity: 1,
  },
});
