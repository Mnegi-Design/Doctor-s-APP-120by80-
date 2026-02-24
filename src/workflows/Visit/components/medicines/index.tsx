import { useState } from "react";
import { View, StyleSheet } from "react-native";

import { colors, spacing } from "design-constants";
import { Typography, Button } from "shared/components";
import { BottomSheetModal } from "../ui";
import { useVideoCall, useVisit } from "../../hooks";

import {
  MedicineForm,
  type Medicine,
  type DrugFrequencyOption,
  type DrugIntakePatternOption,
} from "./form";
import { SegmentHeader } from "../SegmentHeader";
import { useStaticData } from "shared/hooks";

export function Medicines({
  redirectHandler,
}: {
  redirectHandler?: () => void;
}) {
  const { submissionData, updateSubmissionData } = useVisit();
  const { isOnCall } = useVideoCall();

  // This will actually be receiving a list of medicines as initMedicines
  // to ensure that the
  const [medicines, setMedicines] = useState<Medicine[]>(
    submissionData.current.medications
  );
  const canEdit = typeof redirectHandler !== "function";

  const [formState, setFormState] = useState({
    showBottomSheet: false,
    showIndex: null as number | null,
  });

  const closeBottomSheet = () => {
    setFormState({ showBottomSheet: false, showIndex: null });
  };

  const openAdd = () => {
    if (redirectHandler) {
      redirectHandler();
      return;
    }
    setFormState({ showBottomSheet: true, showIndex: null });
  };

  const openEdit = (ind: number) => {
    if (!canEdit) return;
    setFormState({ showBottomSheet: true, showIndex: ind });
  };

  const removeMedicine = (ind: number) => {
    setMedicines((prevMedicines) => {
      const newMedicines = [...prevMedicines];
      newMedicines.splice(ind, 1);
      updateSubmissionData("medications", newMedicines);
      return newMedicines;
    });
  };

  // editMedicineAt is a function which returns a function that edits the
  // medicine at the given index
  const editMedicineAt = (index: number) => (med: Medicine) => {
    setMedicines((prev) => {
      const newMedicines = [...prev];
      newMedicines[index] = med;
      updateSubmissionData("medications", newMedicines);
      return newMedicines;
    });
    closeBottomSheet();
  };

  const addMedicine = (med: Medicine) => {
    setMedicines((prev) => {
      const newMedicines = [...prev, med];
      updateSubmissionData("medications", newMedicines);
      return newMedicines;
    });
    closeBottomSheet();
  };

  return (
    <View style={styles.container}>
      <SegmentHeader
        headingText="Medicines"
        buttonLabel={canEdit ? "Add medicine" : "Edit"}
        buttonIcon={canEdit ? "plus-circle" : "pencil"}
        buttonHandler={openAdd}
        showButton={true}
      />
      <View style={styles.medicineList}>
        {medicines.map((medicine, index) => (
          <ShowMedicine
            canEdit={canEdit}
            key={`medicine-${index}`}
            medicine={medicine}
            onEdit={() => openEdit(index)}
            onRemove={() => removeMedicine(index)}
          />
        ))}
      </View>
      <BottomSheetModal
        open={formState.showBottomSheet}
        onClose={closeBottomSheet}
        heading={
          formState.showIndex !== null ? "Edit Medicine" : "Add Medicine"
        }
        maxHeight={isOnCall ? "66%" : undefined}
        noOverlay={isOnCall}
      >
        <MedicineForm
          onSubmit={
            formState.showIndex !== null
              ? editMedicineAt(formState.showIndex)
              : addMedicine
          }
          med={
            formState.showIndex !== null
              ? medicines[formState.showIndex]
              : undefined
          }
          count={medicines.length}
        />
      </BottomSheetModal>
    </View>
  );
}

function ShowMedicine({
  medicine,
  canEdit = true,
  onEdit,
  onRemove,
}: {
  medicine: Medicine;
  canEdit?: boolean;
  onEdit: () => void;
  onRemove: () => void;
}) {
  const staticData = useStaticData();
  let frequency: DrugFrequencyOption[] = [];
  let intake: DrugIntakePatternOption[] = [];
  if (staticData) {
    frequency = staticData.drugFrequencies;
    intake = staticData.drugIntakePatterns;
  }

  return (
    <View style={styles.medicineCard}>
      <View>
        <View style={styles.medicineHeader}>
          <View style={styles.medicineName}>
            <Typography variant="P_MD" fontWeight="SEMIBOLD">
              {medicine.name}
            </Typography>
          </View>
          <View style={styles.medicineDetails}>
            <View style={styles.medicineFrequency}>
              <Typography
                variant="P_MD"
                fontWeight="MEDIUM"
                style={{ flexWrap: "wrap" }}
              >
                {frequency.find((f) => f.value === medicine.frequencyId)?.label}
              </Typography>
            </View>
            <View style={styles.medicineDose}>
              {/* <View style={{ borderWidth: 1, borderColor: "red" }}> */}
              <Typography variant="P_MD" fontWeight="REGULAR">
                {medicine.dose}
              </Typography>
              {/* </View>
              <View
                style={{
                  borderWidth: 1,
                  borderColor: "red",
                  alignContent: "flex-end",
                }}
              > */}
              <Typography variant="P_MD" fontWeight="REGULAR">
                {medicine.durationUnits === "long-term"
                  ? "Continue"
                  : `${medicine.duration} ${medicine.durationUnits}`}
              </Typography>
              {/* </View> */}
            </View>
          </View>
        </View>
        <View style={styles.medicineInfo}>
          <View style={styles.medicineGenericName}>
            <Typography variant="L_MD" fontWeight="REGULAR">
              {medicine.genericName}
            </Typography>
          </View>
          <View style={styles.medicineIntake}>
            {medicine.intakeId && (
              <Typography variant="P_MD" fontWeight="REGULAR">
                {/* TODO: Handle the conversion of this to the acronym */}
                {intake.find((i) => i.value === medicine.intakeId)?.label}
              </Typography>
            )}
          </View>
        </View>
        {medicine.specialInstruction && (
          <View>
            <Typography
              variant="L_MD"
              fontWeight="REGULAR"
              color={colors.text.LABEL}
            >
              {medicine.specialInstruction}
            </Typography>
          </View>
        )}
      </View>

      {canEdit && (
        <View style={styles.medicineActions}>
          <Button
            onPress={onRemove}
            variant="text"
            style={{ flex: 1 }}
            size="small"
          >
            <Typography variant="P_SM" color={colors.text.ERROR}>
              Remove medicine
            </Typography>
          </Button>
          <Button
            label="Edit details"
            onPress={onEdit}
            variant="outline"
            style={{ flex: 1 }}
            size="small"
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: spacing.SM,
  },
  medicineList: {
    gap: spacing.SM,
  },
  medicineCard: {
    gap: spacing.XSM,
  },
  medicineHeader: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "stretch",
    /**
     * Instead of the gap, hard coded widths are being used instead
     * to achieve the desired layout, since each element is containing
     * wrapping behavior it is not possible to implement it without
     * having the column itself. Hence gap is being abandoned for
     * hard coded widths with justifyContent to handle the spacing gap
     */
    // gap: spacing.XXSM,
    justifyContent: "space-between",
  },
  medicineName: {
    width: "50%",
  },
  medicineDetails: {
    width: "45%",
    flexDirection: "row",
    justifyContent: "space-between",
  },
  medicineFrequency: {
    width: "60%",
    /**
     * The flexDirection is required to make the flexWrap work as
     * expected, even though there are is only 1 item in the column
     */
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  medicineDose: {
    /** This percentage just fits `DROPS` in a single line with a single digit */
    width: "39%",
    flexWrap: "wrap",
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  medicineInfo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  medicineGenericName: {
    width: "60%",
    flexWrap: "wrap",
    flexDirection: "row",
    justifyContent: "flex-start",
    alignItems: "center",
  },
  medicineIntake: {
    width: "37%",
    flexWrap: "wrap",
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
  },
  medicineActions: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.MD,
  },
});
