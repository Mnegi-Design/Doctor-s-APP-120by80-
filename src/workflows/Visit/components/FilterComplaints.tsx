import { StyleSheet, Text, View } from "react-native";
import React, { FC, useState } from "react";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors, spacing } from "design-constants";
import { Button, Typography } from "shared/components";

interface FilterComplaintsProps {
  closeFilter: () => void;
}

export const FilterComplaints: FC<FilterComplaintsProps> = ({
  closeFilter,
}) => {
  const [selectedStatus, setSelectedStatus] = useState("");

  return (
    <View style={styles.container}>
      <View style={styles.form}>
        <View style={styles.header}>
          <View></View>
          <Typography variant="H_SM" align="center" color={colors.text.LABEL}>
            Filter complaints
          </Typography>
          <MaterialCommunityIcons
            name={"close"}
            size={32}
            color={colors.text.LABEL}
            onPress={closeFilter}
            accessibilityLabel={`close icon`}
          />
        </View>
        <View style={styles.formBody}>
          <View style={styles.formControl}>
            {/* TODO: When this component is being taken live, modify this
            to actually use the StyledDropdown component instead */}
            {/* <Dropdown
              label="Complaint"
              variant="medium"
              mode="SIMPLE"
              placeholder="Enter complaint"
              items={[]}
              onValueChange={(value) => console.log(value)}
            /> */}
          </View>
          <View style={styles.formControl}>
            {/* TODO: When this component is being taken live, modify this
            to actually use the StyledDropdown component instead */}
            {/* <Dropdown
              label="Reported"
              variant="medium"
              mode="SIMPLE"
              placeholder="Reported timespan"
              items={[]}
              onValueChange={(value) => console.log(value)}
            /> */}
          </View>
          <View style={styles.statusContainer}>
            <Typography
              variant="P_MD"
              fontWeight="SEMIBOLD"
              color={colors.text.LABEL}
            >
              Complaint status
            </Typography>
            {/* Add radio button here */}
          </View>
          <View style={styles.formControl}>
            {/* TODO: When this component is being taken live, modify this
            to actually use the StyledDropdown component instead */}
            {/* <Dropdown
              label="Diagnosis"
              variant="medium"
              mode="SIMPLE"
              placeholder="Select Diagnosis"
              items={[]}
              onValueChange={(value) => console.log(value)}
            /> */}
          </View>
          <View style={styles.formControl}>
            {/* TODO: When this component is being taken live, modify this
            to actually use the StyledDropdown component instead */}
            {/* <Dropdown
              label="Specialty consulted"
              variant="medium"
              mode="SIMPLE"
              placeholder="Specialisation consulted"
              items={[]}
              onValueChange={(value) => console.log(value)}
            /> */}
          </View>
        </View>
      </View>
      <View style={styles.btnContainer}>
        <View style={{ width: 155 }}>
          <Button
            onPress={closeFilter}
            variant="outline"
            size="small"
            label="Cancel"
          />
        </View>
        <View style={{ width: 155 }}>
          <Button
            onPress={closeFilter}
            variant="filled"
            size="small"
            label="Apply Filter"
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    padding: spacing.MD,
    gap: spacing.XLG,
  },
  form: {
    gap: spacing.XSM,
    alignSelf: "stretch",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  formBody: {
    gap: spacing.SM,
    alignItems: "center",
    alignSelf: "stretch",
    zIndex: 0,
  },
  formControl: {
    minWidth: 328,
    justifyContent: "space-between",
    alignItems: "center",
    alignSelf: "stretch",
    flexDirection: "row",
  },
  btnContainer: {
    justifyContent: "space-between",
    gap: spacing.LG,
    flexDirection: "row",
  },
  statusContainer: {
    minWidth: 328,
    gap: spacing.XSM,
    alignSelf: "stretch",
  },
});

export const complaintStatus = ["Resolved", "Ongoing", "Resolved Today"];
