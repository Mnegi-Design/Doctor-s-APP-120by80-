import { useEffect, useState } from "react";
import { View } from "react-native";
import { PressableInput, StyledPicker, Typography } from "shared/components";
import { SegmentHeader } from "./SegmentHeader";
import { spacing } from "design-constants";
import DatePicker from "react-native-date-picker";
import { addYears, format, formatDistance } from "date-fns";
import { useVisit } from "../hooks";

const followUpTypes = [
  { value: "consultation", label: "Consultation" },
  { value: "with-reports", label: "With reports" },
  { value: "as-needed", label: "As needed" },
];

export type FollowUpType = (typeof followUpTypes)[number]["value"];

export function FollowUp() {
  const { submissionData, updateSubmissionData } = useVisit();
  const [followUpDate, setFollowUpDate] = useState<Date | undefined>(
    submissionData.current.followUpDate
      ? new Date(submissionData.current.followUpDate)
      : undefined
  );
  const [followUpType, setFollowUpType] = useState<FollowUpType>(
    submissionData.current.followUpType || "consultation"
  );
  const [followUpDateString, setFollowUpDateString] = useState(() => {
    if (followUpDate) {
      return formatDistance(followUpDate, new Date(), { addSuffix: true });
    }
    return undefined;
  });
  const [pickerOpen, setPickerOpen] = useState({ date: false, type: false });

  const setterFor = (key: keyof typeof pickerOpen) => (value: boolean) => {
    setPickerOpen((prev) => ({ ...prev, [key]: value }));
  };

  const handleDateSelect = (date: Date) => {
    setFollowUpDate(date);
    setFollowUpDateString(
      formatDistance(date, new Date(), { addSuffix: true })
    );
    setterFor("date")(false);
  };

  const handleTypeSelect = (type: (typeof followUpTypes)[number]["value"]) => {
    setFollowUpType(type);
    if (type === "as-needed") {
      setFollowUpDate(undefined);
      setFollowUpDateString(undefined);
    }
    setterFor("type")(false);
  };

  useEffect(() => {
    updateSubmissionData("followUpDate", followUpDate?.toISOString());
    updateSubmissionData("followUpType", followUpType);
  }, [followUpDate, followUpType, updateSubmissionData]);

  return (
    <View>
      <SegmentHeader headingText="Follow Up" />
      <View
        style={{ flexDirection: "row", alignSelf: "stretch", gap: spacing.XSM }}
      >
        {followUpType !== "as-needed" && (
          <View style={{ flex: 1 }}>
            <PressableInput
              placeholder="Select Follow Up Date"
              labelText="Follow up"
              value={followUpDateString}
              onPress={() => setterFor("date")(true)}
            />
          </View>
        )}
        <View style={{ flex: 1 }}>
          <StyledPicker
            labelText="Follow up type"
            open={pickerOpen.type}
            selected={followUpType}
            onSelectionChange={handleTypeSelect}
            keyExtractor={(option) => option.value}
            formatRenderValue={(value) =>
              followUpTypes.find((type) => type.value === value)?.label || ""
            }
            options={followUpTypes}
          />
        </View>
      </View>
      <DatePicker
        modal
        mode="date"
        title={`Date of follow up (Today is ${format(
          new Date(),
          "dd MMM yyyy"
        )})`}
        open={pickerOpen.date}
        date={followUpDate || new Date()}
        minimumDate={new Date()}
        maximumDate={addYears(new Date(), 1)}
        confirmText="Confirm"
        onConfirm={handleDateSelect}
        onCancel={() => {
          setterFor("date")(false);
        }}
      />
    </View>
  );
}
