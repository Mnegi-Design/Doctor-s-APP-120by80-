import { View, StyleSheet } from "react-native";

import { isToday, safelyFormattedDistanceToNow, tempCtoF } from "shared/helper";
import { Typography } from "shared/components";
import { colors, spacing } from "design-constants";
import { MaterialIcons } from "@expo/vector-icons";
import * as Card from "./Card";

import type { PatientVitalsResponse } from "data/api";

interface VitalValue {
  value: string | number;
  unit: string;
  timeRecorded?: string;
  outOfRange?: boolean;
  label?: string;
}

interface IVital {
  id: number;
  pulse?: VitalValue;
  oxygenSaturation?: VitalValue;
  temperatureF?: VitalValue;
  bp?: VitalValue;
  respiration?: VitalValue;
  weightKg?: VitalValue;
  heightCm?: VitalValue;
  bmi?: VitalValue;
  glucose?: VitalValue;
}

/**
 * Maps the patient vitals response to the patient vitals data
 * which can be used by the VitalDetails component
 */
export function mapPatientVitalsResponseToPatientVitalsData(
  vitals: PatientVitalsResponse["vitals"]
): IVital[] {
  return vitals
    .filter((item) => item.vital)
    .map(({ vital: v }) => ({
      id: v.id,
      weightKg: v.weightKg
        ? { value: v.weightKg, unit: "kg", label: "Weight" }
        : undefined,
      heightCm: v.heightCm
        ? { value: v.heightCm, unit: "cm", label: "Height" }
        : undefined,
      bmi: v.bmi?.value
        ? {
            value: v.bmi.value,
            unit: "",
            outOfRange: false,
            label: "BMI",
          }
        : undefined,
      bp:
        v.bloodPressure?.bps && v.bloodPressure?.bpd
          ? {
              value: `${v.bloodPressure.bps}/${v.bloodPressure.bpd}`,
              unit: v.bloodPressure.units,
              timeRecorded: v.bloodPressure.measurementTime,
              label: "Blood Pressure",
            }
          : undefined,
      pulse: v.pulse
        ? { value: v.pulse, unit: "bpm", label: "Pulse rate" }
        : undefined,
      respiration: v.respirationRate
        ? {
            value: v.respirationRate,
            unit: "bpm",
            label: "Respiration rate",
          }
        : undefined,
      temperatureF:
        v.temperatureC && !isNaN(parseFloat(v.temperatureC))
          ? {
              value: tempCtoF(parseFloat(v.temperatureC)),
              unit: "°F",
              label: `Temp ${v.tempLocation ? v.tempLocation : ""}`,
            }
          : undefined,
      oxygenSaturation: v.oxygenSaturation
        ? {
            value: v.oxygenSaturation,
            unit: "%",
            label: "SpO\u2082",
          }
        : undefined,
      glucose: v.bloodGlucose?.value
        ? {
            value: v.bloodGlucose.value.toString(),
            unit: v.bloodGlucose.units,
            timeRecorded: v.bloodGlucose.measurementTime,
            label: `Blood Sugar ${v.bloodGlucose.measurementType}`,
          }
        : undefined,
    }));
}

export function VitalDetails({ vital }: { vital: IVital }) {
  return (
    <View style={styles.rowGap}>
      <View style={styles.tableRow}>
        {vital.weightKg && <VitalData vital={vital.weightKg} />}
        {vital.heightCm && <VitalData vital={vital.heightCm} />}
        {vital.bmi && <VitalData vital={vital.bmi} />}
      </View>
      <View style={styles.tableRow}>
        {vital.pulse && <VitalData vital={vital.pulse} />}
        {vital.oxygenSaturation && <VitalData vital={vital.oxygenSaturation} />}
        {vital.temperatureF && <VitalData vital={vital.temperatureF} />}
      </View>
      <View style={styles.tableRow}>
        {vital.respiration && <VitalData vital={vital.respiration} />}
      </View>
      <View style={styles.tableRow}>
        {vital.bp && <VitalRowWithRecordedTime vital={vital.bp} />}
      </View>
      <View style={styles.tableRow}>
        {vital.glucose && <VitalRowWithRecordedTime vital={vital.glucose} />}
      </View>
    </View>
  );
}

/**
 * The component handles the case of missing timeRecorded to create a more convenient
 * wrapper component to use
 */
function VitalRowWithRecordedTime({ vital }: { vital: VitalValue }) {
  let timeRecorded = undefined;
  if (vital.timeRecorded) {
    timeRecorded = `measured ${safelyFormattedDistanceToNow(
      vital.timeRecorded
    )}`;
    if (isToday(new Date(vital.timeRecorded))) {
      timeRecorded = "measured earlier today";
    }
  }

  return (
    <View style={styles.tableRow}>
      <VitalData vital={vital} />
      {timeRecorded && (
        <View>
          <Typography
            variant="L_MD"
            fontWeight="REGULAR"
            color={colors.text.PLACEHOLDER}
          >
            {timeRecorded}
          </Typography>
        </View>
      )}
    </View>
  );
}

/**
 * This component handles the addition of a warning label before the value
 * to indicate that the value is out of range to draw attention of the user
 */
function VitalData({ vital }: { vital: VitalValue }) {
  const accessibilityLabel = `${vital.label || ""}: ${vital.value} ${
    vital.unit
  }${vital.outOfRange ? ", out of range" : ""}`;
  return (
    <View>
      {vital.label && (
        <View>
          <Typography
            variant="L_SM"
            fontWeight="SEMIBOLD"
            color={colors.text.PLACEHOLDER}
          >
            {vital.label}
          </Typography>
        </View>
      )}
      <View style={styles.tableRowWarningContainer}>
        {vital.outOfRange && (
          <MaterialIcons
            name="warning"
            size={24}
            color={colors.text.ERROR}
            accessibilityLabel={accessibilityLabel}
            accessible={true}
          />
        )}
        <Card.Content>
          {vital.value} {vital.unit}
        </Card.Content>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  rowGap: { gap: spacing.SM },
  tableRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    flex: 1,
  },
  tableRowWarningContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.XXSM,
  },
});
