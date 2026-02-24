import { ScrollView, StyleSheet, View } from "react-native";
import React from "react";
import { spacing } from "design-constants";
import { Button } from "shared/components/Button/Button";

/**
 * TODO: Review the styling of this component and make it consistent with the
 * other components in the workflow.
 */
export const DocumentHeader = () => {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View style={styles.container}>
        <Button
          label="Filter"
          variant="outline"
          rightIcon="filter"
          size="small"
          onPress={() => console.log("Filter Pressed")}
        />
        <Button
          label="Sort"
          variant="outline"
          rightIcon="sort-variant"
          size="small"
          onPress={() => console.log("Sort Pressed")}
        />
        <Button
          label="Radiology"
          variant="outline"
          size="small"
          onPress={() => console.log("Radiology Pressed")}
        />
        <Button
          label="Pathology"
          variant="outline"
          size="small"
          onPress={() => console.log("Pathology Pressed")}
        />
        <Button
          label="Prescription"
          variant="outline"
          size="small"
          onPress={() => console.log("Prescription Pressed")}
        />
        <Button
          label="Hospitalisation"
          variant="outline"
          size="small"
          onPress={() => console.log("Hospitalisation Pressed")}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    gap: spacing.SM,
    // paddingLeft: spacing.MD,
    alignSelf: "stretch",
  },
});
