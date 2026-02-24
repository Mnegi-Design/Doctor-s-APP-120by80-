/**
 * @module SummaryCards
 * @description Collection of card components for displaying patient summary
 * information
 */

import { View, StyleSheet } from "react-native";

import { colors, spacing } from "design-constants";
import { Typography } from "shared/components";
import { capitalize, safelyFormattedDistanceToNow } from "shared/helper";

import * as Card from "./Card";
import {
  DocumentInfo,
  mapPatientDocumentsResponseToPatientDocumentsData,
} from "./DocumentInfo";
import {
  mapPatientVitalsResponseToPatientVitalsData,
  VitalDetails,
} from "./VitalDetails";
import { PatientCard } from "./PatientCard";

import type { ComponentProps } from "react";
import type { Api } from "data/api";

/**
 * Export only the top level components which the users are expected to work
 * with.
 */
export {
  DoctorNote,
  ActiveComplaints,
  Vital,
  CurrentMedication,
  FamilyHistory,
  Lifestyle,
  CurrentDocuments,
  mapVisitResponseToPatientDetail,
};

interface IDoctorNote {
  date: string;
  note?: string;
  notesShared: boolean;
}

/**
 * A card component that displays a single doctor note, with a button in the
 * footer to handle redirection. This is primarily used in the PatientDetail
 * component where the set of details of a patient are rendered as a card.
 */
function DoctorNote({
  redirectHandler,
  note,
}: {
  redirectHandler: () => void;
  note: IDoctorNote;
}) {
  let doctorNote = "Doctor prefers not to share notes";
  if (note.notesShared) {
    if (note.note && note.note.trim() !== "") {
      doctorNote = note.note;
    } else {
      doctorNote = "No notes recorded for the visit";
    }
  }
  return (
    <Card.Card>
      <Card.Heading>Doctor notes</Card.Heading>
      {note?.date && (
        <Card.SubHeading>
          {safelyFormattedDistanceToNow(note.date)}
        </Card.SubHeading>
      )}
      {note.notesShared ? (
        <Card.Content>{doctorNote}</Card.Content>
      ) : (
        <Typography
          variant="P_MD"
          fontWeight="MEDIUM_ITALIC"
          color={colors.text.LABEL}
        >
          {doctorNote}
        </Typography>
      )}
      <Card.Footer buttonLabel="View all" buttonHandler={redirectHandler} />
    </Card.Card>
  );
}

/**
 * A card component that displays a list of active complaints, with a button in
 * the footer to handle redirection. This is primarily used in the PatientDetail
 * component where the set of details of a patient are rendered as a card.
 */
function ActiveComplaints({
  activeComplaints,
  resolvedCount,
  redirectHandler,
}: {
  activeComplaints: string[];
  resolvedCount?: number;
  redirectHandler: () => void;
}) {
  const secondaryText = resolvedCount
    ? `${resolvedCount} other${resolvedCount > 1 ? "s" : ""} resolved today`
    : "";
  return (
    <Card.Card>
      <Card.Heading>Active complaints</Card.Heading>
      <View style={Card.styles.noSubheading}>
        {activeComplaints.map((complaint, i) => (
          <Card.Content key={`complaint-${i}`}>{complaint}</Card.Content>
        ))}
      </View>
      <Card.Footer
        secondaryText={secondaryText}
        buttonLabel="See details"
        buttonHandler={redirectHandler}
      />
    </Card.Card>
  );
}

interface VitalProps {
  vital: ComponentProps<typeof VitalDetails>["vital"];
  redirectHandler: () => void;
}

function Vital({ vital, redirectHandler }: VitalProps) {
  return (
    <Card.Card>
      <Card.Heading>Vitals</Card.Heading>
      <View style={Card.styles.noSubheading}>
        <VitalDetails vital={vital} />
      </View>
      <Card.Footer buttonLabel="See history" buttonHandler={redirectHandler} />
    </Card.Card>
  );
}

function CurrentMedication({
  medications,
}: {
  medications: { name: string; frequency: string }[];
}) {
  return (
    <Card.Card>
      <Card.Heading>Current medication</Card.Heading>
      <View style={{ ...Card.styles.noSubheading, gap: spacing.XXSM }}>
        {medications.map((medication, i) => (
          <MedicationRow
            medication={medication}
            key={`medication-${i}`}
            bottomBorder={i !== medications.length - 1}
          />
        ))}
      </View>
    </Card.Card>
  );
}

function MedicationRow({
  medication,
  bottomBorder = true,
}: {
  medication: { name: string; frequency: string };
  bottomBorder?: boolean;
}) {
  return (
    <View
      style={{
        ...currentMedicationStyles.tableRow,
        ...(bottomBorder && currentMedicationStyles.tableRowBorder),
      }}
    >
      <Card.Content>{medication.name}</Card.Content>
      <Card.Content>{medication.frequency}</Card.Content>
    </View>
  );
}

// type Relationship = "Father" | "Mother" | "Sibling" | "Child" | "Spouse";
type Relationship = string;

function FamilyHistory({
  familyHistory,
}: {
  familyHistory: Record<Relationship, string[]>;
}) {
  if (Object.keys(familyHistory).length === 0) return <></>;
  return (
    <Card.Card>
      <Card.Heading>Family history</Card.Heading>
      <View style={familyHistoryStyles.tableContainer}>
        {Object.keys(familyHistory).map((relation, i) => {
          if (familyHistory[relation].length === 0) return <></>;
          return (
            <HorizontalKeyValueRow
              key={`family-history-${i}`}
              label={relation}
              value={familyHistory[relation].join(", ")}
            />
          );
        })}
      </View>
    </Card.Card>
  );
}

function HorizontalKeyValueRow({
  label,
  value,
  children,
}: {
  label: string;
  value?: string;
  children?: React.ReactNode;
}) {
  return (
    <View style={familyHistoryStyles.tableRow}>
      <View style={familyHistoryStyles.tableRowLabel}>
        <Typography
          variant="P_MD"
          fontWeight="MEDIUM"
          color={colors.text.LABEL}
        >
          {capitalize(label)}
        </Typography>
      </View>
      <View style={familyHistoryStyles.tableRowValue}>
        {typeof value === "string" ? (
          <Typography
            variant="P_MD"
            fontWeight="MEDIUM"
            color={colors.text.PRIMARY}
          >
            {value}
          </Typography>
        ) : (
          children
        )}
      </View>
    </View>
  );
}

const NoInputText = () => (
  <Typography
    variant="P_SM"
    fontWeight="REGULAR_ITALIC"
    color={colors.text.PLACEHOLDER}
  >
    No input provided by user
  </Typography>
);

function Lifestyle({
  alcoholData,
  tobaccoData,
  sleepData,
}: {
  alcoholData?: string;
  tobaccoData?: string;
  sleepData?: string;
}) {
  const data = [
    { label: "Alcohol", value: alcoholData },
    { label: "Tobacco", value: tobaccoData },
    { label: "Sleep", value: sleepData },
  ];

  return (
    <Card.Card>
      <Card.Heading>Lifestyle</Card.Heading>
      <View style={Card.styles.noSubheading}>
        {data.map((item) =>
          item.value ? (
            <HorizontalKeyValueRow
              key={item.label}
              label={item.label}
              value={item.value}
            />
          ) : (
            <HorizontalKeyValueRow key={item.label} label={item.label}>
              <NoInputText />
            </HorizontalKeyValueRow>
          )
        )}
      </View>
    </Card.Card>
  );
}

interface CurrentDocumentProps {
  documents: ComponentProps<typeof DocumentInfo>["document"][];
  redirectHandler?: () => void;
  showHeading?: boolean;
}

/**
 * The component will render all the documents provided as props, if the
 * number of documents is very large it will be advisable to provide a slice
 * of the documents array as props.
 *
 * If the redirectHandler is not passed, the bottom button will not be rendered
 * which triggers the redirection/navigation.
 */
function CurrentDocuments({
  documents,
  redirectHandler,
  showHeading = true,
}: CurrentDocumentProps) {
  return (
    <Card.Card>
      {showHeading && <Card.Heading>Current documents</Card.Heading>}
      <View style={[Card.styles.noSubheading, { gap: spacing.XXSM }]}>
        {documents.map((document, i) => (
          <DocumentInfo key={`document-${i}`} document={document} />
        ))}
      </View>
      {redirectHandler && (
        <Card.Footer
          buttonLabel="View old reports"
          buttonHandler={redirectHandler}
        />
      )}
    </Card.Card>
  );
}

/**
 * Maps the visit response to the patient detail object
 * which is used to render the various summary cards on the patient detail
 * screen.
 */
function mapVisitResponseToPatientDetail(
  visit: Awaited<ReturnType<Api["getVisitDetails"]>>["visit"]
) {
  const patient = {
    id: visit.patient.id,
    title: visit.patient?.title || undefined,
    name: visit.patient?.name || "Unknown",
    gender: visit.patient?.gender || "Unknown",
    dob: visit.patient?.dob || "",
    profilePhotoUrl: visit.patient?.profilePhotoUrl || undefined,
    lastVisitCompletedOn: visit.patient.lastCompletedVisitOn,
    isAvailable: visit.isAvailable,
  } satisfies ComponentProps<typeof PatientCard>["patient"];

  let doctorNote = undefined;
  if (visit.prescription) {
    doctorNote = {
      date: visit.prescription.createdAt,
      note: visit.prescription.doctorNote,
      notesShared: visit.doctor.sharesNotes,
    };
  } else if (visit.lastPrescription) {
    doctorNote = {
      date: visit.lastPrescription.createdAt,
      note: visit.lastPrescription.doctorNote,
      notesShared: visit.doctor.sharesNotes,
    };
  }

  const activeComplaints =
    visit.complaints?.map(
      (c) => `${c.title}${c.duration ? ` since ${c.duration}` : ""}`
    ) || [];

  // Reuse the vitals mapping function
  const vital = visit.vital
    ? mapPatientVitalsResponseToPatientVitalsData([{ vital: visit.vital }])[0]
    : {};

  const medications =
    visit.medication?.map((m) => ({
      name: m.completeDrugName || m.name,
      frequency: m.frequency?.short || "",
    })) || [];

  // Reuse the documents mapping function
  const documents = visit.documents
    ? mapPatientDocumentsResponseToPatientDocumentsData(visit.documents)
    : [];

  const familyHistory: Record<string, string[]> = {};
  visit.familyHistory?.forEach((fh) => {
    if (!familyHistory[fh.relationship]) familyHistory[fh.relationship] = [];
    familyHistory[fh.relationship].push(fh.history);
  });

  const alcohol = visit.lifestyles.find((l) =>
    l.title.toLowerCase().includes("alcohol")
  );
  const tobacco = visit.lifestyles.find((l) =>
    l.title.toLowerCase().includes("tobacco")
  );
  const sleep = visit.lifestyles.find((l) =>
    l.title.toLowerCase().includes("sleep")
  );

  return {
    patient,
    doctorNote,
    activeComplaints,
    vital,
    medications,
    documents,
    familyHistory,
    lifestyle: {
      alcoholData: alcohol
        ? `${alcohol.quantity || ""} ${alcohol.unit || ""}`.trim()
        : undefined,
      tobaccoData: tobacco
        ? `${tobacco.quantity || ""} ${tobacco.unit || ""}`.trim()
        : undefined,
      sleepData: sleep
        ? `${sleep.quantity || ""} ${sleep.unit || ""}`.trim()
        : undefined,
    },
  };
}

const familyHistoryStyles = StyleSheet.create({
  tableContainer: {
    ...Card.styles.noSubheading,
    gap: spacing.XXSM,
  },
  tableRow: {
    flexDirection: "row",
    gap: spacing.LG,
    flex: 1,
  },
  tableRowLabel: {
    minWidth: "18%",
    justifyContent: "center",
  },
  tableRowValue: {
    flex: 1,
  },
});

const currentMedicationStyles = StyleSheet.create({
  tableContainer: {
    ...Card.styles.noSubheading,
    gap: spacing.XXSM,
  },
  tableRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    flex: 1,
  },
  tableRowBorder: {
    borderBottomWidth: 0.25,
    borderColor: colors.border.DEFAULT,
  },
});
