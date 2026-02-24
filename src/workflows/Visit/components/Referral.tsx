import React, { useCallback, useState } from "react";
import { useWindowDimensions, View } from "react-native";
import { Typography, Button, InputField } from "shared/components";
import { colors, spacing } from "../../../design-constants";
import { useVisit } from "../hooks";
import { SegmentHeader } from "./SegmentHeader";
import { PrimarySecondaryButton } from "./ui";

type ReferralNote = {
  department: string;
  center: string;
  note: string;
};

const isNoteEmpty = (note: ReferralNote) =>
  note.department.trim() === "" &&
  note.center.trim() === "" &&
  note.note.trim() === "";

export function Referral({
  redirectHandler,
}: {
  redirectHandler?: () => void;
}) {
  const { submissionData, updateSubmissionData } = useVisit();
  const [showForm, setShowForm] = useState(false);
  const [noteHasContent, setNoteHasContent] = useState(
    !isNoteEmpty(submissionData.current.referral)
  );

  const canEdit = typeof redirectHandler !== "function";
  const openForm = () => {
    if (redirectHandler) {
      redirectHandler();
      return;
    }
    setShowForm(true);
  };

  const submitHandler = useCallback(
    ({ department, center, note }: ReferralNote) => {
      updateSubmissionData("referral", {
        department,
        center,
        note,
      });
      setShowForm(false);
      setNoteHasContent(!isNoteEmpty({ department, center, note }));
    },
    [updateSubmissionData]
  );

  const clearNote = useCallback(() => {
    updateSubmissionData("referral", {
      note: "",
      center: "",
      department: "",
    });
    setNoteHasContent(false);
  }, [updateSubmissionData]);

  let segmentButtonText = "Edit";
  let showButton = true;
  let segmentButtonIcon: React.ComponentProps<
    typeof SegmentHeader
  >["buttonIcon"] = "pencil";
  let infoMessage: string | undefined = undefined;
  if (canEdit) {
    segmentButtonText = noteHasContent ? "Edit referral" : "Add referral";
    segmentButtonIcon = noteHasContent ? "pencil" : "plus-circle";
    showButton = !showForm;
    infoMessage = undefined;
  }

  return (
    <View>
      <SegmentHeader
        headingText="Refer patient"
        buttonLabel={segmentButtonText}
        buttonHandler={openForm}
        buttonIcon={segmentButtonIcon}
        showButton={showButton}
        infoMessage={infoMessage}
      />
      {noteHasContent && !showForm && <ShowNote deleteNote={clearNote} />}
      {showForm && (
        <ReferralForm
          closeForm={() => setShowForm(false)}
          onSave={submitHandler}
        />
      )}
    </View>
  );
}

function ShowNote({ deleteNote }: { deleteNote: () => void }) {
  const { width } = useWindowDimensions();
  const { submissionData } = useVisit();
  const note = submissionData.current.referral;
  // TODO: Implement a modal here for the confirmation before deleting the note
  return (
    <View style={{ gap: spacing.XSM }}>
      <View
        style={{ flexDirection: "row", alignItems: "center", gap: spacing.SM }}
      >
        <Typography
          variant="L_LG"
          color={colors.text.LABEL}
          fontWeight="SEMIBOLD"
        >
          To:
        </Typography>
        <View style={{ flex: 1 }}>
          <Typography variant="P_MD" color={colors.text.PRIMARY}>
            {note.department}
          </Typography>
        </View>
      </View>
      {note.center.trim() !== "" && (
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.SM,
          }}
        >
          <Typography
            variant="L_LG"
            color={colors.text.LABEL}
            fontWeight="SEMIBOLD"
          >
            Of:
          </Typography>
          <View style={{ flex: 1 }}>
            <Typography variant="P_MD" color={colors.text.PRIMARY}>
              {note.center}
            </Typography>
          </View>
        </View>
      )}
      <View style={{ gap: spacing.XXSM }}>
        <Typography
          variant="L_LG"
          color={colors.text.LABEL}
          fontWeight="SEMIBOLD"
        >
          Note:
        </Typography>
        <Typography variant="P_MD" color={colors.text.PRIMARY}>
          {note.note}
        </Typography>
      </View>
      <View style={{ maxWidth: width * 0.45 }}>
        <Button
          variant="outline"
          onPress={deleteNote}
          size="small"
          style={{ borderColor: colors.bg.ERROR }}
        >
          <Typography variant="P_SM" color={colors.text.ERROR}>
            Delete referral note
          </Typography>
        </Button>
      </View>
    </View>
  );
}

function ReferralForm({
  onSave,
  closeForm,
}: {
  closeForm: () => void;
  onSave: (note: ReferralNote) => void;
}) {
  const { submissionData } = useVisit();
  const noteHasContent = !isNoteEmpty(submissionData.current.referral);
  const [referNote, setReferralNote] = useState(
    submissionData.current.referral
  );

  return (
    <View style={{ gap: spacing.MD }}>
      <View style={{ gap: spacing.XXSM }}>
        <InputField
          id="referral-department"
          variant="medium"
          labelText="Specialisation / Department"
          placeholder="Enter specialty or department"
          onChangeText={(t) =>
            setReferralNote((p) => ({ ...p, department: t }))
          }
          value={referNote.department || undefined}
        />
        <InputField
          id="referral-center"
          variant="medium"
          labelText="Referral center"
          placeholder="Enter referral center (if known)"
          onChangeText={(t) => setReferralNote((p) => ({ ...p, center: t }))}
          value={referNote.center || undefined}
        />
        <InputField
          id="referral-note"
          variant="medium"
          labelText="Referral note"
          placeholder="Add referral details to be indicated in the note"
          onChangeText={(t) => setReferralNote((p) => ({ ...p, note: t }))}
          value={referNote.note || undefined}
          multiline
          style={{ height: 128, color: colors.text.PRIMARY }}
        />
      </View>
      <PrimarySecondaryButton
        primary={{
          label: noteHasContent ? "Update referral" : "Save referral",
          onPress: () => onSave(referNote),
          disabled: !referNote.note.trim(),
        }}
        secondary={{
          label: "Cancel",
          onPress: closeForm,
        }}
      />
    </View>
  );
}
