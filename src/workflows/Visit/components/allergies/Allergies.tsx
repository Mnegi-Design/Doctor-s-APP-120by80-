import { type ComponentProps, useState } from "react";
import { View } from "react-native";

import { colors, spacing } from "design-constants";
import { Typography } from "shared/components";
import {
  useAllergies,
  validations,
  type WorkingAllergy,
} from "../../hooks/useAllergies";
import { AllergyForm } from "./AllergiesForm";
import { SegmentHeader } from "../SegmentHeader";
import { useVisit } from "workflows/Visit/hooks/VisitProvider";
import { capitalize } from "shared/helper";

export function Allergies({
  redirectHandler,
}: {
  redirectHandler?: () => void;
}) {
  // TODO: for final implementation, these can be passed as props as well to
  // the component allowing for the parent to handle working with the hook
  // to ensure the data is available easily at the time of submission
  const { submissionData } = useVisit();
  const allergies = submissionData.current?.workingAllergies;
  const { formSubmitHandler } = useAllergies();
  const [showForm, setShowForm] = useState(false);

  const canEdit = typeof redirectHandler !== "function";
  const hasAllergy = (allergies?.length ?? 0) > 0;

  const submitHandler = (allergies: WorkingAllergy[]) => {
    formSubmitHandler(allergies);
    setShowForm(false);
  };

  const openAdd = () => {
    if (redirectHandler) {
      redirectHandler();
      return;
    }
    setShowForm(true);
  };

  let buttonProps: Omit<
    ComponentProps<typeof SegmentHeader>,
    "headingText" | "buttonHandler"
  > = {
    buttonLabel: "Edit",
    buttonIcon: "pencil",
    infoMessage: undefined,
    showButton: true,
  };
  if (canEdit) {
    buttonProps.buttonLabel =
      (allergies?.filter((a) => a.newStatus === "Suspected").length ?? 0) > 0
        ? "Confirm allergies"
        : "Add allergies";
    buttonProps.showButton = !showForm;
    buttonProps.buttonIcon = hasAllergy ? "pencil" : "plus-circle";
    buttonProps.infoMessage =
      !showForm && hasAllergy
        ? "Confirm or reject suspected allergies"
        : undefined;
  }

  return (
    <View>
      <SegmentHeader
        headingText="Allergies"
        {...buttonProps}
        buttonHandler={openAdd}
      />
      {!showForm && <ShowAllergies />}
      {showForm && (
        <AllergyForm
          closeForm={() => setShowForm(false)}
          onSubmit={submitHandler}
        />
      )}
    </View>
  );
}

function ShowAllergies() {
  const { submissionData } = useVisit();
  const allergies = submissionData.current.workingAllergies;
  const { isAdded, isEdited } = validations;

  return (
    <View style={{ gap: spacing.XSM }}>
      {allergies.map((allergy) => (
        <View
          key={allergy.id}
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <Typography variant="P_MD" color={colors.text.PRIMARY}>
            {allergy.title || allergy.observation} -{" "}
            {isEdited(allergy)
              ? capitalize(allergy.newStatus)
              : capitalize(allergy.currentStatus)}
          </Typography>
          {(isAdded(allergy) || isEdited(allergy)) && (
            <Typography variant="L_MD" color={colors.text.LABEL}>
              {isAdded(allergy) ? "New added" : "Edited"}
            </Typography>
          )}
        </View>
      ))}
    </View>
  );
}
