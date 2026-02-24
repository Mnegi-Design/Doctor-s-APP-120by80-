import { Pressable, StyleSheet, View } from "react-native";
import React from "react";
import { MaterialIcons } from "@expo/vector-icons";

import { colors, spacing } from "design-constants";
import { Typography } from "shared/components";

interface ListItemProps {
  item: { label: string; leftIcon?: boolean; disabled?: boolean };
  pressHandler: () => void;
}

export function ListItem({ item, pressHandler }: ListItemProps) {
  return (
    <Pressable
      style={styles.listItemContainer}
      onPress={pressHandler}
      disabled={item.disabled || false}
    >
      <View
        style={[
          styles.textIconContainer,
          item.leftIcon ? styles.withLeftIcon : styles.withoutLeftIcon,
        ]}
      >
        {/* TODO: This should be implemented to make it more generic, i.e. user should be able to pass either the color etc. or the react
            node itself */}
        {item.leftIcon && (
          <MaterialIcons name={"warning"} size={24} color={colors.text.ERROR} />
        )}
        <Typography variant="P_LG" fontWeight="MEDIUM">
          {item.label}
        </Typography>
      </View>
      <MaterialIcons
        name={"arrow-forward-ios"}
        size={24}
        color={colors.text.ICON}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  listItemContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    flexGrow: 1,
    paddingVertical: spacing.SM,
  },
  withLeftIcon: {
    paddingLeft: 0,
  },
  withoutLeftIcon: {
    paddingLeft: spacing.SM,
  },
  textIconContainer: {
    flexDirection: "row",
    gap: spacing.XSM,
  },
});
