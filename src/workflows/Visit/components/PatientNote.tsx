import { useCallback, useState } from "react";
import { Pressable, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

import { colors, spacing } from "design-constants";
import { Typography, InputField } from "shared/components";
import { useVisit } from "../hooks";
import { SegmentHeader } from "./SegmentHeader";
import { PrimarySecondaryButton } from "./ui";

const isNoteEmpty = (note: string) => note.trim() === "";

export function PatientNote({
  redirectHandler,
}: {
  redirectHandler?: () => void;
}) {
  const { submissionData, updateSubmissionData } = useVisit();
  const [showForm, setShowForm] = useState(false);
  const [noteHasContent, setNoteHasContent] = useState(
    !isNoteEmpty(submissionData.current.patientNote)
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
    (note: string) => {
      updateSubmissionData("patientNote", note);
      setShowForm(false);
      setNoteHasContent(!isNoteEmpty(note));
    },
    [updateSubmissionData]
  );

  const clearNote = useCallback(() => {
    updateSubmissionData("patientNote", "");
    setNoteHasContent(false);
  }, [updateSubmissionData]);

  let segmentButtonText = "Edit";
  let showButton = true;
  let segmentButtonIcon: React.ComponentProps<
    typeof SegmentHeader
  >["buttonIcon"] = "pencil";
  let infoMessage: string | undefined = undefined;
  if (canEdit) {
    segmentButtonText = noteHasContent ? "Edit note" : "Add note";
    segmentButtonIcon = noteHasContent ? "pencil" : "plus-circle";
    showButton = !showForm;
    infoMessage = "This is the note shared with patients on their prescription";
  }

  return (
    <View>
      <SegmentHeader
        headingText="Patient note"
        buttonLabel={segmentButtonText}
        buttonHandler={openForm}
        buttonIcon={segmentButtonIcon}
        showButton={showButton}
        infoMessage={infoMessage}
      />
      {!showForm && <ShowNotes deleteNote={clearNote} />}
      {showForm && (
        <NoteForm
          closeForm={() => setShowForm(false)}
          saveNote={submitHandler}
        />
      )}
    </View>
  );
}

/**
 * TODO: The component now only shows the last note, as per the design
 * we need to show more notes from the past.
 */
function ShowNotes({ deleteNote }: { deleteNote: () => void }) {
  const { submissionData } = useVisit();
  const note = submissionData.current.patientNote;

  // TODO: Add animation here
  return (
    <View style={{ gap: spacing.SM }}>
      {note.trim() !== "" && (
        <>
          <ShowNote note={{ note: note }} />
          <View>
            <Pressable
              onPress={deleteNote}
              style={{ maxHeight: 40, maxWidth: 40 }}
            >
              <MaterialIcons
                name="delete"
                size={24}
                color={colors.text.ERROR}
              />
            </Pressable>
          </View>
        </>
      )}
    </View>
  );
}

function ShowNote({ note }: { note: { note: string; createdAt?: string } }) {
  let textDate = "unknown";
  if (note.createdAt) {
    if (new Date(note.createdAt).toDateString() === new Date().toDateString()) {
      textDate = "Today";
    } else {
      textDate = new Date(note.createdAt).toLocaleDateString("en-IN");
    }
  }
  return (
    <View>
      {note.createdAt && (
        <View style={{ flexDirection: "row-reverse" }}>
          <Typography
            variant="L_MD"
            color={colors.text.PLACEHOLDER}
            fontWeight="SEMIBOLD"
          >
            {textDate}
          </Typography>
        </View>
      )}
      <Typography variant="P_MD" color={colors.text.PRIMARY}>
        {note.note}
      </Typography>
    </View>
  );
}

function NoteForm({
  closeForm,
  saveNote,
}: {
  closeForm: () => void;
  saveNote: (note: string) => void;
}) {
  const { submissionData } = useVisit();
  const [value, setValue] = useState(submissionData.current.patientNote);
  const noteExists = !isNoteEmpty(value);

  return (
    <View style={{ gap: spacing.MD }}>
      <View>
        <InputField
          id="note"
          variant="medium"
          placeholder="Add notes which will be shared with the patient as 'other instructions' in their prescription. You can add other directives for the treatment plan here."
          onChangeText={(text) => setValue(text)}
          multiline
          style={{ height: 128 }}
          autoFocus
        />
      </View>
      <PrimarySecondaryButton
        primary={{
          label: noteExists ? "Update note" : "Save note",
          onPress: () => saveNote(value),
          disabled: !value.trim(),
        }}
        secondary={{
          label: "Cancel",
          onPress: closeForm,
        }}
      />
    </View>
  );
}
