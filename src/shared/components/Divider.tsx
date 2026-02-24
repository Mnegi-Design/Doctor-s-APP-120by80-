import { StyleSheet, View } from "react-native";

import { colors, spacing } from "design-constants";

type DividerProps = {
  size: keyof typeof variableStyles;
};

export function Divider({ size = "standard" }: DividerProps) {
  return <View style={[styles.divider, styles[size]]} />;
}

type ItemSeparatorProps = {
  /**
   * Use the spacing constants to set the vertical padding around
   * the divider
   */
  vPadding?: number;
} & Partial<DividerProps>;

/**
 * This component is to be used as a separator between items in a list,
 * and is used as the `ItemSeparatorComponent` prop for the `FlatList`
 * component.
 * It is a simple wrapper around the `Divider` component, with a vertical
 * padding set to the value of the `vPadding` prop.
 *
 * @example
 * <FlatList
 *  data={data}
 *  renderItem={({ item }) => } />}
 *  ItemSeparatorComponent={() => <ItemSeparator size="light" vPadding={spacing.XSM} />}
 * />
 */
export function ItemSeparator({
  size = "light",
  vPadding = spacing.SM,
}: ItemSeparatorProps) {
  return (
    <View style={{ paddingVertical: vPadding }}>
      <Divider size={size} />
    </View>
  );
}

const variableStyles = {
  light: {
    height: 0.5,
  },
  standard: {
    height: 1.0,
  },
};

const styles = StyleSheet.create({
  divider: {
    backgroundColor: colors.border.DEFAULT,
    // confirm if this is required:
    flexDirection: "row",
    flexGrow: 1,
  },
  ...variableStyles,
});
