import React, { useState, useRef, type ComponentProps } from "react";
import { TextInput, Dimensions, View } from "react-native";

import { spacing, colors } from "design-constants";
import {
  Button,
  setterGenerator,
  StyledPicker,
  PressableInput,
  Typography,
  Toast,
} from "shared/components";
import { dropdownStyles, inputVariantStyles, pageStyle } from "shared/styles";

import { medicationDurationUnits } from "../static_data";
import { MedicineSearch } from "./search";

import type { DrugResponse } from "data/api/types";
import { useStaticData } from "shared/hooks";
import { ErrorBlock } from "workflows/Onboarding/components/ErrorBlock";

const screenHorizontalPadding = spacing.MD;
const allowedWidth =
  Dimensions.get("window").width - 2 * screenHorizontalPadding;

const row2Widths = {
  duration: allowedWidth * 0.1,
  durationUnits: allowedWidth * 0.3,
  dose: allowedWidth * 0.27,
};
const intakeWidth =
  allowedWidth -
  row2Widths.duration -
  row2Widths.durationUnits -
  row2Widths.dose;

export type Medicine = {
  id: string;
  isTemp: boolean;
  name: string;
  /** This is the DrugFrequency ID from the static data available through useStaticData hook */
  frequencyId?: number;
  duration: string;
  durationUnits: string;
  /** This is the DrugIntakePattern ID from the static data available through useStaticData hook */
  intakeId?: number;
  dose: string;
  specialInstruction?: string;
  isAddedDrug: boolean;
  genericName?: string;
};

export type DrugFrequencyOption = NonNullable<
  ReturnType<typeof useStaticData>
>["drugFrequencies"][number];
export type DrugIntakePatternOption = NonNullable<
  ReturnType<typeof useStaticData>
>["drugIntakePatterns"][number];

/**
 * This form has no onCancel button
 */
export function MedicineForm({
  med,
  onSubmit,
  count,
}: {
  med?: Medicine;
  onSubmit: (m: Medicine) => void;
  // This is the number of medicines already added to the
  // prescription (medicines.length)
  count: number;
}) {
  // This is to allow for easier form filling by bringing elements into focus
  // based on the submit and entry of form
  const durationRef = useRef<TextInput>(null);
  const doseRef = useRef<TextInput>(null);
  let drugFrequencies: DrugFrequencyOption[] = [];
  let drugIntakePatterns: DrugIntakePatternOption[] = [];
  const staticData = useStaticData();
  if (!staticData) {
    Toast.show({
      type: "info",
      text1: "Data unavailable",
      text2: "Prescription data is unavailable, please try again later",
    });
  } else {
    drugFrequencies = staticData.drugFrequencies;
    drugIntakePatterns = staticData.drugIntakePatterns;
  }

  const [errors, setErrors] = useState<string[]>([]);
  // This is the combined state manager for all the pickers
  const [pickerOpen, setPickerOpen] = useState({
    frequency: false,
    durationUnits: false,
    intake: false,
  });
  const setterFor = setterGenerator(pickerOpen, setPickerOpen);

  const [inSearchMode, setInSearchMode] = useState(med ? false : true);

  // TODO: This should be coming as props else default
  const [medicine, setMedicine] = useState({
    id: med?.id || "",
    isTemp: med?.isTemp || false,
    med: med?.name || "",
    frequencyId: med?.frequencyId,
    duration: med?.duration || "",
    durationUnits: med?.durationUnits || "days",
    intakeId: med?.intakeId,
    dose: med?.dose || "",
    specialInstruction: med?.specialInstruction || "",
  });
  const [hasSpecialInstruction, setHasSpecialInstruction] = useState(
    med?.specialInstruction ? true : true
  );

  // This method is being defined instead of directly allowing state
  // updates to the medicine state object so as to handle implicit
  // requirements when a user selects values, i.e. this function is
  // to be used as the centralized way to ensure that the fields make
  // sense with respect to each other's selection. When a single method/case
  // starts to grow large/complex for this function it should be split out
  // like it has been done in the case of handleMedicineSelect.
  function updateValue<T extends keyof typeof medicine>(
    key: T,
    v: (typeof medicine)[T]
  ) {
    setMedicine((prev) => ({ ...prev, [key]: v }));
    // In case the duration unit is being set to long-term
    if (key === "durationUnits" && v === "long-term") {
      updateValue("duration", "");
    }
    // This is only to keep the pickerOpen state in sync
    // this doesn't actually trigger a close on the picker as
    // documented in the Picker component
    if (
      Object.keys(pickerOpen).includes(key) &&
      pickerOpen[key as keyof typeof pickerOpen]
    ) {
      setterFor(key as keyof typeof pickerOpen)(false);
    }
  }

  const validateMedicine = (med: typeof medicine) => {
    const errs = [];
    if (!med.durationUnits) {
      errs.push("Duration type is required");
    }
    if (!med.duration && med.durationUnits !== "long-term") {
      errs.push("Duration is required");
    }
    if (!med.dose) {
      errs.push("Dose is required");
    }
    setErrors(errs);
    return errs.length === 0;
  };

  /**
   * On selection of medicine from the search bar,
   * 1. the medicine name should be updated
   * 2. the dose should be updated using the doseFromMedicine helper
   * 3. the frequency picker should be opened if it is not already populated
   */
  const handleMedicineSelect: ComponentProps<
    typeof MedicineSearch
  >["onMedicineSelect"] = (med) => {
    updateValue("med", med.drug_name);
    updateValue("id", med.id);
    updateValue("isTemp", med.is_temp === 1);
    setInSearchMode(false);
    const dose = doseFromMedicine(med);
    if (dose) {
      updateValue("dose", dose);
    }
    if (!medicine.frequencyId) {
      updateValue(
        "frequencyId",
        drugFrequencies.find((f) => f.label.includes("OD"))?.value
      );
      if (!medicine.intakeId) {
        updateValue(
          "intakeId",
          drugIntakePatterns.find((f) => f.label.includes("WITH_MEAL"))?.value
        );
      }
      setterFor("frequency")(true);
    }
  };

  if (inSearchMode) {
    return (
      <MedicineSearch
        onMedicineSelect={handleMedicineSelect}
        onAddMedicine={(med) => {
          const v = {
            drug_name: med,
            id: `new-${count}`,
            is_temp: 1,
            manufacturer: { name: "unknown" },
          };
          handleMedicineSelect(v);
        }}
        medName={medicine.med}
      />
    );
  }

  return (
    <View style={pageStyle.container}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          alignSelf: "stretch",
        }}
      >
        <View style={{ width: allowedWidth * 0.6 }}>
          <PressableInput
            placeholder="Medicine name"
            onPress={() => setInSearchMode(true)}
            value={medicine.med}
            icon="search"
            // noWrap TODO: Address this and the issue with the shared close icon on the top right causing the entire bottom sheet to close
            // even when a medicine is selected
            style={{
              ...dropdownStyles.topLeftRounded,
              ...dropdownStyles.defaultStyle,
              borderRightWidth: 0,
            }}
          />
        </View>
        <View
          style={{
            width: allowedWidth * 0.4,
          }}
        >
          <StyledPicker
            options={drugFrequencies}
            placeholder="Intake freq."
            onSelectionChange={(v) => updateValue("frequencyId", v)}
            selected={medicine.frequencyId}
            keyExtractor={(item) => item?.value?.toString() || ""}
            prompt="Select medication frequency"
            formatRenderValue={(v) => {
              const option = drugFrequencies.find((f) => f.value === v);
              if (!option) return "";
              return `${option?.label.slice(0, 12) || ""}`;
            }}
            style={{
              ...dropdownStyles.topRightRounded,
              ...dropdownStyles.defaultStyle,
            }}
            open={pickerOpen.frequency}
          />
        </View>
      </View>
      {/* Duration, dose and intake pattern row */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
        }}
      >
        <View style={{ width: row2Widths.duration }}>
          <TextInput
            id="duration"
            ref={durationRef}
            value={medicine.duration}
            onChangeText={(t) =>
              updateValue("duration", t.replaceAll(new RegExp(/[^0-9]/g), ""))
            }
            placeholder="#"
            placeholderTextColor={colors.text.PLACEHOLDER}
            editable={medicine.durationUnits !== "long-term"}
            keyboardType="phone-pad"
            onSubmitEditing={(v) => {
              setterFor("durationUnits")(true);
            }}
            style={{
              ...dropdownStyles.defaultStyle,
              borderTopWidth: 0,
              ...inputVariantStyles("medium", false).style,
              ...(hasSpecialInstruction
                ? dropdownStyles.noRoundedBorder
                : dropdownStyles.bottomLeftRounded),
              ...(medicine.durationUnits === "long-term"
                ? { backgroundColor: colors.bg.DISABLED }
                : {}),
              paddingHorizontal: spacing.XXSM,
              borderWidth: 1,
              borderColor: colors.border.DEFAULT,
              paddingTop: -1,
              textAlignVertical: "center",
              textAlign: "right",
              color: colors.text.PRIMARY,
            }}
          />
        </View>
        <View
          style={{
            width: row2Widths.durationUnits,
          }}
        >
          <StyledPicker
            options={medicationDurationUnits}
            placeholder="Duration unit"
            onSelectionChange={(v) => updateValue("durationUnits", v)}
            selected={medicine.durationUnits}
            keyExtractor={(item) => item.value}
            prompt="Select duration unit"
            formatRenderValue={(v) => {
              const option = medicationDurationUnits.find((f) => f.value === v);
              if (!option) return "";
              return `${option?.label.slice(0, 12) || ""}`;
            }}
            style={{
              ...dropdownStyles.defaultStyle,
              ...dropdownStyles.noRoundedBorder,
              borderTopWidth: 0,
              borderRightWidth: 0,
              borderLeftWidth: 0,
            }}
            open={pickerOpen.durationUnits}
          />
        </View>
        <View
          style={{
            width: row2Widths.dose,
          }}
        >
          <TextInput
            ref={doseRef}
            onChangeText={(t) => updateValue("dose", t.toUpperCase())}
            value={medicine.dose}
            onSubmitEditing={() => {
              // check if the values are empty before moving focus
              setterFor("intake")(true);
            }}
            placeholder="Dose"
            placeholderTextColor={colors.text.PLACEHOLDER}
            style={{
              ...inputVariantStyles("medium", false).style,
              ...dropdownStyles.noRoundedBorder,
              borderWidth: 1,
              borderColor: colors.border.DEFAULT,
              borderTopWidth: 0,
              borderRightWidth: 0,
              paddingTop: -1,
              paddingHorizontal: spacing.XSM,
              textAlignVertical: "center",
              color: colors.text.PRIMARY,
            }}
          />
        </View>
        <View
          style={{
            width: intakeWidth,
          }}
        >
          <StyledPicker
            options={drugIntakePatterns}
            placeholder="Intake"
            onSelectionChange={(v) => updateValue("intakeId", v)}
            selected={medicine.intakeId}
            keyExtractor={(item) => item?.value?.toString() || ""}
            prompt="Medicine intake direction"
            formatRenderValue={(v) => {
              const option = drugIntakePatterns.find((f) => f.value === v);
              if (!option) return "";
              return `${option?.label.slice(0, 12) || ""}`;
            }}
            style={{
              ...dropdownStyles.defaultStyle,
              ...(hasSpecialInstruction
                ? dropdownStyles.noRoundedBorder
                : dropdownStyles.bottomRightRounded),
              borderTopWidth: 0,
            }}
            open={pickerOpen.intake}
          />
        </View>
      </View>
      {hasSpecialInstruction && (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <View style={{ width: allowedWidth }}>
            <TextInput
              placeholder="Add custom instruction"
              placeholderTextColor={colors.text.PLACEHOLDER}
              defaultValue={medicine.specialInstruction || ""}
              onChangeText={(t) => updateValue("specialInstruction", t)}
              style={{
                ...inputVariantStyles("medium", false).style,
                ...dropdownStyles.bottomRounded,
                color: colors.text.PRIMARY,
                borderTopWidth: 0,
                paddingHorizontal: spacing.XSM,
                borderWidth: 1,
                borderColor: colors.border.DEFAULT,
                textAlignVertical: "center",
              }}
            />
          </View>
        </View>
      )}
      {/* Button row add instruction and save medicine */}
      {errors.length > 0 && (
        <View style={{ paddingVertical: spacing.XXSM }}>
          <ErrorBlock errors={errors} />
        </View>
      )}

      <View
        style={{
          flexDirection: "row",
          gap: spacing.SM,
          width: "100%",
          marginTop: spacing.XSM,
        }}
      >
        <View
          style={{
            flex: 1,
          }}
        >
          <Button
            variant="text"
            size="small"
            id="add-instruction"
            onPress={() =>
              setHasSpecialInstruction((p) => {
                if (p) {
                  updateValue("specialInstruction", "");
                }
                return !p;
              })
            }
          >
            <Typography
              variant="P_MD"
              color={
                hasSpecialInstruction ? colors.text.ERROR : colors.text.BRAND
              }
              fontWeight={hasSpecialInstruction ? "MEDIUM" : "SEMIBOLD"}
            >
              {hasSpecialInstruction ? "Remove instruction" : "Add instruction"}
            </Typography>
          </Button>
        </View>
        <View style={{ flex: 1, paddingHorizontal: spacing.MD }}>
          <Button
            variant="filled"
            size="small"
            id="add-medicine"
            onPress={() => {
              if (!validateMedicine(medicine)) {
                return;
              }
              // TODO: Fix this implementation for new added medicine
              // TODO: Review as isAddedDrug is not being used presently anywhere
              let isAddedDrug = false;
              if (!med) {
                isAddedDrug = true;
              }
              onSubmit({
                // TODO: Fix handling of new added medicine
                id: medicine.id,
                name: medicine.med,
                frequencyId: medicine.frequencyId,
                duration: medicine.duration,
                durationUnits: medicine.durationUnits,
                intakeId: medicine.intakeId,
                dose: medicine.dose,
                specialInstruction: medicine.specialInstruction || undefined,
                isTemp: medicine.isTemp,
                isAddedDrug,
              });
            }}
            label="Save medicine"
          />
        </View>
      </View>
    </View>
  );
}

function doseFromMedicine(
  medicine: DrugResponse["data"][number]
): string | undefined {
  if (
    ["tablet", "tab"].some((i) => medicine.drug_name.toLowerCase().includes(i))
  ) {
    return "1 TAB";
  }
  if (
    ["cap", "capsule"].some((i) => medicine.drug_name.toLowerCase().includes(i))
  ) {
    return "1 CAP";
  }
  if (["syrup"].some((i) => medicine.drug_name.toLowerCase().includes(i))) {
    return "5 ML";
  }
  if (
    ["drops", "drop"].some((i) => medicine.drug_name.toLowerCase().includes(i))
  ) {
    return "2 DROPS";
  }
  if (["injection"].some((i) => medicine.drug_name.toLowerCase().includes(i))) {
    return "1 INJ/AMP";
  }
  if (
    ["ointment", "cream", "gel", "spray"].some((i) =>
      medicine.drug_name.toLowerCase().includes(i)
    )
  ) {
    return "cover area";
  }
  if (
    ["suspension", "powder", "sachet"].some((i) =>
      medicine.drug_name.toLowerCase().includes(i)
    )
  ) {
    return "1 SACHET";
  }
  if (["inhaler"].some((i) => medicine.drug_name.toLowerCase().includes(i))) {
    return "2 PUFFS";
  }
  return undefined;
}
