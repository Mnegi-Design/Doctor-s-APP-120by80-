import { StyleSheet, View } from "react-native";
import React, { FC } from "react";
import { ScrollView } from "react-native-gesture-handler";
import { Button } from "shared/components";
import { spacing } from "design-constants";

interface ComplaintHeaderProps {
  openFilter: () => void;
}

// TODO: Styling and entire component implementation to be reviewed once backend starts to
// support filter and sort functionality from the api
export const ComplaintHeader: FC<ComplaintHeaderProps> = ({ openFilter }) => {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View style={styles.container}>
        <Button
          label="Filter"
          variant="outline"
          rightIcon="filter"
          size="small"
          onPress={openFilter}
        />
        <Button
          label="Sort"
          variant="outline"
          rightIcon="sort-variant"
          size="small"
          onPress={() => console.log("Add new complaint")}
        />
        <Button
          label="Active complaints"
          variant="outline"
          size="small"
          onPress={() => console.log("Add new complaint")}
        />
        <Button
          label="All resolved"
          variant="outline"
          size="small"
          onPress={() => console.log("Add new complaint")}
        />
        <Button
          label="Resolved today"
          variant="outline"
          size="small"
          onPress={() => console.log("Add new complaint")}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    paddingHorizontal: spacing.MD,
    gap: spacing.SM,
    alignSelf: "stretch",
  },
});
