import { type ComponentProps, useEffect, useState } from "react";
import { View } from "react-native";

import { colors, spacing } from "design-constants";
import { useComplaints } from "../hooks";
import { useVisit } from "../hooks";
import { Typography, DefaultLoader } from "shared/components";
import { ComplaintForm } from "./ComplaintForm";
import { SegmentHeader } from "./SegmentHeader";

/**
 * This component uses the useVisit hook internally, so it should be rendered
 * inside a VisitProvider.
 */
export function Complaint({
  redirectHandler,
}: {
  redirectHandler?: () => void;
}) {
  const { formSubmitHandler } = useComplaints();
  // This is needed in this component due to custom text being shown
  // to the user, i.e. when the content is there vs. not there
  const { submissionData } = useVisit();
  const complaints = submissionData.current.workingComplaints;
  const [showForm, setShowForm] = useState(false);

  const hasComplaints = complaints?.length > 0;

  // canEdit is true when no redirectHandler is provided (inline editing mode)
  const canEdit = typeof redirectHandler !== "function";

  const openAdd = () => {
    if (redirectHandler) {
      redirectHandler();
      return;
    }
    setShowForm(true);
  };

  const submitHandler = (current: typeof complaints) => {
    formSubmitHandler(current);
    setShowForm(false);
  };

  const closeForm = () => {
    setShowForm(false);
  };

  const buttonProps: Omit<
    ComponentProps<typeof SegmentHeader>,
    "headingText" | "buttonHandler"
  > = {
    infoMessage: undefined,
    buttonLabel: "Edit",
    buttonIcon: "pencil",
    showButton: true,
  };
  if (canEdit) {
    buttonProps.infoMessage =
      "Remove or add complaints which are relevant to the prescription. Only relevant complaints will be shown in the prescription.";
    buttonProps.buttonLabel = hasComplaints ? "Edit" : "Add";
    buttonProps.buttonIcon = hasComplaints ? "pencil" : "plus-circle";
    buttonProps.showButton = !showForm;
  }

  if (!complaints) {
    return <DefaultLoader />;
  }

  return (
    <View style={{ gap: showForm ? spacing.MD : spacing.SM }}>
      <SegmentHeader
        headingText="Complaints"
        {...buttonProps}
        buttonHandler={openAdd}
      />
      {showForm ? (
        <ComplaintForm closeForm={closeForm} submitHandler={submitHandler} />
      ) : (
        <ShowComplaints />
      )}
    </View>
  );
}

// TODO: Review if the ComplaintDetail component can be broken down
// and it's subcomponents can be reused here instead. Typings should be
// reused definitely
function ShowComplaints() {
  const { submissionData } = useVisit();
  const complaints = submissionData.current.workingComplaints;
  const activeComplaints = complaints.filter((c) => !c.deleted);

  if (activeComplaints.length === 0) {
    return (
      <Typography
        variant="P_MD"
        fontWeight="MEDIUM_ITALIC"
        color={colors.text.PLACEHOLDER}
      >
        No complaints recorded for this visit
      </Typography>
    );
  }

  return activeComplaints.map((complaint) => (
    <View key={complaint.id}>
      <Typography variant="P_MD" color={colors.text.PRIMARY}>
        {complaint.title} - {complaint.duration ?? "duration not provided"}
      </Typography>
      {complaint.summary && (
        <Typography variant="P_MD" color={colors.text.LABEL}>
          <Typography
            variant="P_MD"
            fontWeight="REGULAR_ITALIC"
            color={colors.text.LABEL}
            style={{ textDecorationLine: "underline" }}
          >
            Summary
          </Typography>
          {`: `}
          {complaint.summary}
        </Typography>
      )}
    </View>
  ));
}
