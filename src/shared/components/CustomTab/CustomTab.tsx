import React, { useState, ReactNode } from "react";
import { View, Pressable, StyleSheet } from "react-native";

import { Typography } from "../Typography";
import { shadow, colors, spacing, borderRadius } from "design-constants";

export interface TabData<T extends ReactNode = ReactNode> {
  name: string;
  content: T;
  disabled?: boolean;
}

interface TabGroupProps<T extends ReactNode> {
  tabs: TabData<T>[];
  defaultIndex?: number;
  onChange?: (index: number) => void;
}

/**
 * @deprecated
 * Note: Avoid using this for greater than 3 tabs in mobile view port,
 * to constrain the content height or width, wrap the component in a
 * ScrollView or a View depending upon requirement
 */
export function TabGroup<T extends ReactNode>({
  tabs,
  defaultIndex = 0,
  onChange,
}: TabGroupProps<T>) {
  const [selectedTab, setSelectedTab] = useState(defaultIndex);

  const handleTabPress = (index: number) => {
    if (!tabs[index].disabled) {
      setSelectedTab(index);
      onChange?.(index);
    }
  };

  return (
    <>
      <View style={[styles.container]}>
        {tabs.map((tab, index) => (
          <View style={styles.tabContainer} key={index}>
            <Pressable
              onPress={() => handleTabPress(index)}
              style={({ pressed }) => [
                styles.tab,
                selectedTab === index && styles.activeTab,
                tab.disabled && styles.disabledTab,
                pressed && !tab.disabled && styles.pressedTab,
              ]}
              disabled={tab.disabled}
              accessibilityLabel={tab.name}
              accessibilityRole="tab"
            >
              <Typography
                variant="P_MD"
                fontWeight="SEMIBOLD"
                align="center"
                style={[
                  styles.tabText,
                  selectedTab === index && styles.activeTabText,
                  tab.disabled && styles.disabledTabText,
                ]}
                numberOfLines={1}
              >
                {tab.name}
              </Typography>
            </Pressable>
          </View>
        ))}
      </View>
      <View style={styles.contentContainer}>
        {typeof tabs[selectedTab].content === "string" ? (
          <Typography variant="P_MD">{tabs[selectedTab].content}</Typography>
        ) : (
          tabs[selectedTab].content
        )}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    borderRadius: borderRadius.XSM,
    paddingBottom: spacing.XXSM,
    borderBottomWidth: 1,
    borderColor: colors.border.DEFAULT,
  },
  tabContainer: {
    flex: 1,
    marginHorizontal: spacing.XXSM,
  },
  tab: {
    paddingVertical: spacing.SM,
  },
  activeTab: {
    backgroundColor: colors.bg.PRIMARY,
    borderRadius: borderRadius.XSM,
    borderWidth: 0.5,
    borderColor: colors.border.DEFAULT,
    ...shadow.XSM,
  },
  disabledTab: {
    opacity: 0.85,
  },
  pressedTab: {
    opacity: 0.8,
  },
  tabText: {
    color: colors.text.LABEL,
  },
  activeTabText: {
    color: colors.text.BRAND,
  },
  disabledTabText: {
    color: colors.text.DISABLED,
  },
  contentContainer: {
    flex: 1,
    // this may have to be removed in the future
    // if the user wants to start at lower or higher height from the bottom of
    // the tabs, else negative margins and paddings will be seen to counter this
    paddingVertical: spacing.MD,
  },
});
