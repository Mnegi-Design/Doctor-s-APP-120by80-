import React, { useCallback, useEffect, useRef, useState } from "react";
import { View, Pressable, Dimensions } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

import { colors, spacing } from "design-constants";
import { InputField, StyledPicker, Toast, Typography } from "shared/components";
import {
  AllergyStatus,
  allergyStatuses,
  useAllergiesForm,
  validations,
  type WorkingAllergy,
} from "../../hooks";
import { PrimarySecondaryButton } from "../ui";
import { capitalize } from "shared/helper";

export function AllergyForm({
  closeForm,
  onSubmit,
}: {
  closeForm: () => void;
  onSubmit: (allergies: WorkingAllergy[]) => void;
}) {
  const {
    formAllergies,
    updateAllergy,
    removeAllergy,
    addNewAllergy,
    checkValidations,
    canCloseForm,
  } = useAllergiesForm();
  const [newAllergy, setNewAllergy] = useState("");
  const timerId = useRef<ReturnType<typeof setTimeout>>(null);

  useEffect(() => {
    return () => {
      if (timerId.current) {
        clearTimeout(timerId.current);
      }
    };
  }, []);

  return (
    <View
      style={{
        paddingVertical: spacing.XSM,
        gap: spacing.SM,
        alignSelf: "stretch",
      }}
    >
      <View style={{ gap: spacing.XSM }}>
        {formAllergies.map((allergy, ind) => {
          const currentStatus = allergy.currentStatus || "Suspected";
          if (currentStatus === "Confirmed") {
            return <ConfirmedAllergyElement key={allergy.id} {...allergy} />;
          } else if (["Suspected", "Known"].includes(currentStatus)) {
            return (
              <SuspectedAllergyElement
                key={allergy.id}
                allergy={allergy}
                onChange={(k, v) => updateAllergy(ind, k, v)}
                removeHandler={() => removeAllergy(ind)}
              />
            );
          } else if (currentStatus === "Irrelevant") {
            // return <RejectedAllergyElement {...allergy} />;
            return null;
          } else {
            // what about the case when status is rejected, seek suggestions
            // for this
            // TODO: Raise an error to the error monitoring service
            return null;
          }
        })}
      </View>
      <InputField
        placeholder="Add new allergy"
        variant="medium"
        id="new-allergy"
        value={newAllergy}
        onChangeText={setNewAllergy}
        onSubmitEditing={(e) => {
          addNewAllergy(e.nativeEvent.text);
          setNewAllergy("");
        }}
      />
      <PrimarySecondaryButton
        primary={{
          label:
            formAllergies.length > 0 ? "Update allergies" : "Add allergies",
          disabled: newAllergy.trim().length !== 0,
          onPress: () => {
            if (newAllergy.length > 0) {
              // TODO: add a modal to handle this case
              console.log(
                "warning indicating that new allergy hasn't been added yet"
              );
              return;
            }
            if (checkValidations()) {
              onSubmit(formAllergies);
              closeForm();
            } else {
              Toast.show({
                type: "info",
                text1: "Fix errors",
                text2: "Please fix the errors to save allergies",
                visibilityTime: 3000,
              });
              // TODO: add handling in UI for errors
              console.log("let the ui update with the errors", formAllergies);
            }
          },
        }}
        secondary={{
          label: "Cancel",
          onPress: () => {
            if (canCloseForm() && newAllergy.trim().length === 0) {
              closeForm();
            } else {
              const waitMs = 3000;
              timerId.current = setTimeout(() => closeForm(), waitMs);
              Toast.show({
                type: "info",
                text1: "Unsaved changes",
                text2: "Closing form without saving, tap to cancel",
                visibilityTime: waitMs,
                onPress: () => {
                  timerId.current && clearTimeout(timerId.current);
                  Toast.hide();
                },
              });
            }
          },
        }}
      />
    </View>
  );
}

function SuspectedAllergyElement({
  allergy,
  onChange,
  removeHandler,
}: {
  allergy: WorkingAllergy;
  onChange: (arg0: "newStatus" | "newDoctorNote", arg1: string) => void;
  removeHandler?: () => void;
}) {
  const isEdited = validations.isEdited(allergy);
  const doctorNote = isEdited ? allergy.newDoctorNote : allergy.remark;

  const onStatusChange = (val: AllergyStatus) => {
    onChange("newStatus", val);
  };

  return (
    <View
      style={{
        gap: spacing.XXSM,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          gap: spacing.MD,
          alignItems: "center",
        }}
      >
        <View style={{ flex: 1 }}>
          <Typography variant="P_MD" color={colors.text.PRIMARY}>
            {allergy.title || allergy.observation} -{" "}
            {capitalize(allergy?.currentStatus)}
          </Typography>
        </View>
        <View
          style={{
            minWidth: Dimensions.get("window").width * 0.4,
          }}
        >
          <StyledPicker
            options={allergyStatuses.map((v) => ({
              label: v === "Known" ? "Known (Self-reported)" : v,
              value: v,
            }))}
            keyExtractor={(item) => item.value}
            selected={allergy.newStatus}
            onSelectionChange={onStatusChange}
            placeholder="Select "
            prompt="Select new status"
          />
        </View>
      </View>
      {validations.isEdited(allergy) && validations.noteRequired(allergy) && (
        <InputField
          placeholder="Enter reason for selected status"
          variant="small"
          id="doctor-comment"
          value={doctorNote}
          onChangeText={(t) => onChange("newDoctorNote", t)}
          errorMessage={allergy.error.doctorNote || undefined}
        />
      )}
      {validations.isAdded(allergy) && (
        <Pressable style={{ maxWidth: 40 }} onPress={removeHandler}>
          <MaterialIcons name="delete" size={32} color={colors.text.ERROR} />
        </Pressable>
      )}
    </View>
  );
}

function ConfirmedAllergyElement(allergy: WorkingAllergy) {
  const confirmationNote = allergy.newDoctorNote || allergy.remark;

  return (
    <View
      style={{
        flexDirection: "row",
        gap: spacing.MD,
        alignItems: "center",
        flex: 1,
      }}
    >
      <View
        style={{
          gap: spacing.XXSM,
          flex: 1,
          justifyContent: "center",
        }}
      >
        <Typography variant="P_MD" color={colors.text.DISABLED}>
          {allergy.title || allergy.observation} - Confirmed
        </Typography>
        <View style={{ minHeight: spacing.SM }}>
          {confirmationNote && (
            <Typography variant="L_MD" color={colors.text.DISABLED}>
              {validations.isEdited(allergy)
                ? allergy.newDoctorNote
                : allergy.remark}
            </Typography>
          )}
        </View>
      </View>
      <View style={{}}>
        <Typography
          variant="L_MD"
          color={colors.text.DISABLED}
          fontWeight="REGULAR_ITALIC"
        >
          Edit not allowed
        </Typography>
      </View>
    </View>
  );
}
