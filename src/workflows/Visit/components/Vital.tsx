import { useState } from "react";
import { StyleSheet, View } from "react-native";
import { colors, spacing } from "design-constants";
import { Checkbox, InputField, Toast, Typography } from "shared/components";
import { SegmentHeader } from "./SegmentHeader";
import { safelyFormattedDistanceToNow, tempCtoF } from "shared/helper";
import { PrimarySecondaryButton } from "./ui";
import { useVitals, useVitalsForm } from "../hooks";

export function Vital({ redirectHandler }: { redirectHandler?: () => void }) {
  const { vitals, formSubmitHandler, resetVitals } = useVitals();
  if (!vitals) {
    return (
      <View>
        <SegmentHeader headingText="Vitals" />
        <Typography
          variant="P_MD"
          fontWeight="MEDIUM"
          color={colors.text.PRIMARY}
        >
          No vitals found
        </Typography>
      </View>
    );
  }

  const { toggleDelete, addReason, canCloseForm } = useVitalsForm();
  const [isEditing, setIsEditing] = useState(false);

  const canEdit = typeof redirectHandler !== "function";
  const openEdit = () => {
    if (redirectHandler) {
      redirectHandler();
      return;
    }
    setIsEditing(true);
  };

  const handleSave = () => {
    // TODO: instead of using the same canCloseForm; refer to the implemenation
    // of checkValidations in useComplaint to ensure the hooks are more
    // consistent as well as their usage as well
    if (!canCloseForm()) {
      Toast.show({
        type: "error",
        text1: "Cannot save form",
        text2: "Please provide reasons for all rejected vitals",
      });
      return;
    }
    formSubmitHandler(vitals);
    setIsEditing(false);
  };

  const handleClose = () => {
    if (canCloseForm()) {
      resetVitals();
      setIsEditing(false);
    } else {
      // TODO: Show an error message
      Toast.show({
        type: "error",
        text1: "Cannot close form",
        text2: "Please provide reasons for all rejected vitals",
      });
      resetVitals();
      setIsEditing(false);
    }
  };

  return (
    <View style={styles.container}>
      <SegmentHeader
        headingText="Vitals"
        infoMessage={
          canEdit
            ? "Mark vitals as incorrect if they are not appropriate based on patient's visible or observed condition"
            : undefined
        }
        showButton={!isEditing}
        buttonLabel="Edit"
        buttonIcon="pencil"
        buttonHandler={openEdit}
      />
      <View style={styles.wrapper}>
        {vitals.weightKg?.value && (
          <VitalRow
            label="Weight"
            value={`${vitals.weightKg.value} kg`}
            rejected={vitals.weightKg.rejected}
            editable={isEditing}
            toggleReject={() => toggleDelete("weightKg")}
            reason={vitals.weightKg.reason}
            onReasonChange={(reason) => addReason("weightKg", reason)}
          />
        )}
        {vitals.heightCm?.value && (
          <VitalRow
            label="Height"
            value={`${vitals.heightCm.value} cm`}
            rejected={vitals.heightCm.rejected}
            editable={isEditing}
            toggleReject={() => toggleDelete("heightCm")}
            reason={vitals.heightCm.reason}
            onReasonChange={(reason) => addReason("heightCm", reason)}
          />
        )}
        {vitals.bmi?.value?.value && (
          <VitalRow
            label="BMI"
            value={vitals.bmi.value?.value}
            rejected={vitals.bmi.rejected}
            editable={isEditing}
            toggleReject={() => toggleDelete("bmi")}
            reason={vitals.bmi.reason}
            onReasonChange={(reason) => addReason("bmi", reason)}
          />
        )}
        {vitals.pulse?.value && (
          <VitalRow
            label="Pulse"
            value={`${vitals.pulse.value} bpm`}
            rejected={vitals.pulse.rejected}
            editable={isEditing}
            toggleReject={() => toggleDelete("pulse")}
            reason={vitals.pulse.reason}
            onReasonChange={(reason) => addReason("pulse", reason)}
          />
        )}
        {vitals.oxygenSaturation?.value && (
          <VitalRow
            label="Oxygen Saturation"
            value={`${vitals.oxygenSaturation.value}%`}
            rejected={vitals.oxygenSaturation.rejected}
            editable={isEditing}
            toggleReject={() => toggleDelete("oxygenSaturation")}
            reason={vitals.oxygenSaturation.reason}
            onReasonChange={(reason) => addReason("oxygenSaturation", reason)}
          />
        )}
        {vitals.temperatureC?.value && (
          <VitalRow
            label="Temperature"
            value={`${tempCtoF(parseFloat(vitals.temperatureC.value))} °F`}
            rejected={vitals.temperatureC.rejected}
            editable={isEditing}
            toggleReject={() => toggleDelete("temperatureC")}
            reason={vitals.temperatureC.reason}
            onReasonChange={(reason) => addReason("temperatureC", reason)}
          />
        )}
        {vitals.respirationRate?.value && (
          <VitalRow
            label="Respiration Rate"
            value={`${vitals.respirationRate.value} bpm`}
            rejected={vitals.respirationRate.rejected}
            editable={isEditing}
            toggleReject={() => toggleDelete("respirationRate")}
            reason={vitals.respirationRate.reason}
            onReasonChange={(reason) => addReason("respirationRate", reason)}
          />
        )}
        {vitals.bloodPressure?.value?.bps && (
          <VitalRow
            label="Blood Pressure"
            value={`${vitals.bloodPressure.value?.bps}/${vitals.bloodPressure.value?.bpd} mm Hg`}
            rejected={vitals.bloodPressure.rejected}
            editable={isEditing}
            toggleReject={() => toggleDelete("bloodPressure")}
            reason={vitals.bloodPressure.reason}
            onReasonChange={(reason) => addReason("bloodPressure", reason)}
          />
        )}
        {vitals.bloodGlucose?.value?.value && (
          <VitalRow
            label="Blood Glucose"
            value={`${vitals.bloodGlucose.value?.value} ${vitals.bloodGlucose.value?.units} (${vitals.bloodGlucose.value?.measurementType})`}
            rejected={vitals.bloodGlucose.rejected}
            editable={isEditing}
            toggleReject={() => toggleDelete("bloodGlucose")}
            reason={vitals.bloodGlucose.reason}
            onReasonChange={(reason) => addReason("bloodGlucose", reason)}
          />
        )}
      </View>
      {isEditing && (
        // This is only temporary, until a revised implementation of the bottom
        // tabs is done, the styling that is
        <View style={styles.buttonContainer}>
          <PrimarySecondaryButton
            primary={{
              label: "Save",
              onPress: handleSave,
            }}
            secondary={{
              label: "Cancel",
              onPress: handleClose,
            }}
          />
        </View>
      )}
    </View>
  );
}

interface VitalRowProps {
  label: string;
  value?: string;
  toggleReject: (arg0: boolean) => void;
  onReasonChange: (arg0: string) => void;
  editable: boolean;
  recordedAt?: string;
  rejected?: boolean;
  reason?: string;
}

function VitalRow({
  label,
  value,
  rejected,
  toggleReject,
  onReasonChange,
  editable,
  recordedAt,
  reason,
}: VitalRowProps) {
  const handleRejectPress = (b: boolean) => {
    toggleReject(b);
  };

  const textDecorationLine = rejected && !editable ? "line-through" : "none";

  if (!value) {
    return <></>;
  }
  return (
    <View style={styles.vitalContainer}>
      <View style={styles.vitalRow}>
        <View
          style={[
            styles.vitalSpecifics,
            { paddingRight: editable ? 0 : spacing.MD },
          ]}
        >
          <Typography
            variant="P_MD"
            color={colors.text.LABEL}
            style={{ textDecorationLine }}
          >
            {label}
          </Typography>
          <View style={{ alignItems: "flex-end" }}>
            <Typography variant="P_MD" style={{ textDecorationLine }}>
              {value}
            </Typography>
            {recordedAt && (
              <Typography
                variant="L_SM"
                color={colors.text.PLACEHOLDER}
                style={{ textDecorationLine }}
              >
                {safelyFormattedDistanceToNow(recordedAt)}
              </Typography>
            )}
          </View>
        </View>
        {editable && (
          <View style={styles.checkboxContainer}>
            <Checkbox
              onPress={handleRejectPress}
              defaultChecked={rejected}
              label=""
              icon={rejected ? "close" : "check"}
            />
          </View>
        )}
      </View>
      {rejected &&
        (editable ? (
          <InputField
            id={`${value}-reason`}
            labelText=""
            placeholder={`Reason for rejecting ${label.toLowerCase()}`}
            variant="small"
            value={reason}
            onChangeText={onReasonChange}
          />
        ) : (
          reason && (
            <View style={{ flexDirection: "row-reverse" }}>
              <Typography
                variant="P_MD"
                color={colors.text.LABEL}
                fontWeight="REGULAR_ITALIC"
              >
                {reason}
              </Typography>
            </View>
          )
        ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: "stretch",
    alignItems: "flex-start",
    gap: spacing.XSM,
  },
  wrapper: {
    alignItems: "flex-start",
    gap: spacing.SM,
    alignSelf: "stretch",
  },
  vitalContainer: {
    gap: spacing.XXSM,
    alignSelf: "stretch",
  },
  vitalRow: {
    flexDirection: "row",
    gap: spacing.LG,
    alignSelf: "stretch",
    alignItems: "center",
  },
  vitalSpecifics: {
    flex: 1,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  checkboxContainer: {
    width: 40,
  },
  // This is only temporary, until a revised implementation of the bottom
  // tabs is done
  buttonContainer: {
    paddingTop: spacing.MD,
    alignSelf: "stretch",
    paddingBottom: spacing.LG,
  },
});
