import { useCallback, useState } from "react";
import { Pressable, View } from "react-native";
import { MaterialIcons } from "@expo/vector-icons";

import { colors, spacing } from "design-constants";
import { Typography, InputField } from "shared/components";
import { useVisit } from "../hooks";
import { SegmentHeader } from "./SegmentHeader";
import { PrimarySecondaryButton } from "./ui";

const isNoteEmpty = (note: string) => note.trim() === "";

export function DoctorNotes({
  redirectHandler,
}: {
  redirectHandler?: () => void;
}) {
  const { submissionData, updateSubmissionData } = useVisit();
  const [showForm, setShowForm] = useState(false);
  const [noteHasContent, setNoteHasContent] = useState(
    !isNoteEmpty(submissionData.current.doctorNote)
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
      updateSubmissionData("doctorNote", note);
      setShowForm(false);
      setNoteHasContent(!isNoteEmpty(note));
    },
    [updateSubmissionData]
  );

  const clearNote = useCallback(() => {
    updateSubmissionData("doctorNote", "");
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
    // TODO: Add this to the info message when preferences are live
    // infoMessage = "You can see your sharing preferences in the settings screen";
    infoMessage =
      "These notes are not shared with the patient and are not visible to them";
  }

  return (
    <View>
      <SegmentHeader
        headingText="Doctor notes"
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
  const { data, submissionData } = useVisit();
  const newNote = submissionData.current.doctorNote;

  //
  let oldNote = undefined;
  if (data?.visit.prescription) {
    oldNote = {
      createdAt: data.visit.prescription.createdAt,
      note: data.visit.prescription.doctorNote,
      // notesShared: data.visit.doctor.sharesNotes,
    };
  } else if (data?.visit.lastPrescription) {
    oldNote = {
      createdAt: data.visit.lastPrescription.createdAt,
      note: data.visit.lastPrescription.doctorNote,
      // notesShared: data.visit.doctor.sharesNotes,
    };
  }

  // TODO: Add animation here
  return (
    <View style={{ gap: spacing.SM }}>
      {newNote.trim() && (
        <>
          <ShowNote
            note={{ note: newNote, createdAt: new Date().toISOString() }}
          />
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
      {oldNote?.note ? (
        <ShowNote note={{ note: oldNote.note, createdAt: oldNote.createdAt }} />
      ) : (
        <>
          <Typography
            variant="P_SM"
            color={colors.text.PLACEHOLDER}
            fontWeight="REGULAR_ITALIC"
          >
            No note recorded in previous visit
          </Typography>
        </>
      )}
    </View>
  );
}

function ShowNote({ note }: { note: { note: string; createdAt: string } }) {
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
      <View style={{ flexDirection: "row-reverse" }}>
        <Typography
          variant="L_MD"
          color={colors.text.PLACEHOLDER}
          fontWeight="SEMIBOLD"
        >
          {textDate}
        </Typography>
      </View>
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
  const [value, setValue] = useState(submissionData.current.doctorNote);
  const noteExists = !isNoteEmpty(value);

  return (
    <View style={{ gap: spacing.MD }}>
      <View>
        <InputField
          id="note"
          variant="medium"
          placeholder="Add notes for you future reference and for other doctors to see if your preferences permit it."
          onChangeText={(text) => setValue(text)}
          multiline
          style={{ height: 128 }}
          additionalStyles={{ width: "100%" }}
          defaultValue={value}
          autoFocus
          // value={value || ""}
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
