import { Animated, StyleSheet, View } from "react-native";
import React, { type ComponentProps, useRef, useState } from "react";
import * as WebBrowser from "expo-web-browser";

import { spacing, colors } from "design-constants";
import { Button, Typography, StaticChip } from "shared/components";

import { DocumentViewer } from "./DocumentViewer";
import { DocumentInfo } from "./DocumentInfo";
import * as SummaryCards from "./SummaryCards";

import { safelyFormattedDistanceToNow } from "shared/helper";
import { VisitSummaryResponse } from "data/api";

interface VisitSummaryProps {
  visit: VisitSummaryData;
  showNoteOnly?: boolean;
}

export interface VisitSummaryData {
  id: number;
  notes: string;
  visitDate: string;
  doctor: {
    // Review this and update this type based on the API implementation
    id: number;
    name: string;
    designation: string;
    doctorNotesShared: boolean;
  };
  provisionalDiagnosis: boolean;
  diagnosis: string[];
  complaint: {
    id: number;
    status?: "active" | "resolved";
    title: string;
    reportedOn: string;
  }[];
  prescriptionUrl: string;
  // This should always come from the API as handling this is not possible
  // on the client side
  followUpStatus?: "pending" | "completed" | "missed" | "unknown";
  documents: ComponentProps<typeof DocumentInfo>["document"][];
}

/**
 * Maps the visit summary response to the visit summary data
 * which is used to render the visit summary.
 */
export function mapVisitSummaryResponseToVisitSummaryData(
  visit: VisitSummaryResponse["visits"][number]
) {
  return {
    id: visit.id,
    notes: visit.prescription?.doctorNote || "",
    visitDate: visit.datetime,
    doctor: {
      id: visit.doctor.id,
      name: visit.doctor.name || "",
      designation: visit.doctor.designation || "",
      doctorNotesShared: visit.doctor.sharesNotes,
    },
    provisionalDiagnosis:
      visit.prescription?.diagnosis?.diagnosisType?.toLowerCase() ===
      "provisional",
    diagnosis:
      visit.prescription?.diagnosis?.diagnoses ||
      visit.prescription?.diagnosis?.icdData?.map((d) => d.shortDesc) ||
      [],
    prescriptionUrl: visit.prescription?.url || "",
    complaint: visit.complaints.map((c) => ({
      id: c.id,
      status: c.currentStatus as "active" | "resolved",
      title: c.title,
      reportedOn: c.createdAt,
    })),
    // followUpStatus: "completed", // This field is not available in the API response
    documents:
      visit.documents?.map((d) => ({
        id: d.id,
        title: d.type,
        date: d.createdAt,
        url: d.attachments[0]?.url || "",
        subtitle: d.remark,
        contentType: d.attachments[0]?.type,
        name: d.attachments[0]?.name,
      })) || [],
    // pathologyNote: visit.prescription?.pathologyNote?.tests || [],
    // radiologyNote: visit.prescription?.radiologyNote?.tests || [],
    // dietNote: visit.prescription?.dietNote?.dietData || [],
    // exerciseNote: visit.prescription?.exerciseNote?.tests || [],
  } satisfies VisitSummaryData;
}

export function VisitSummary({
  visit,
  showNoteOnly = false,
}: VisitSummaryProps) {
  const [isShowDocs, setIsShowDocs] = useState(false);
  const animatedHeight = useRef(new Animated.Value(0)).current;
  const [contentHeight, setContentHeight] = useState(0);

  let doctorNote = "Doctor prefers not to share notes";
  if (visit.doctor.doctorNotesShared) {
    if (visit.notes && visit.notes.trim() !== "") {
      doctorNote = visit.notes;
    } else {
      doctorNote = "No notes recorded for the visit";
    }
  }
  // TODO: instead, directly have the button open and show the docs and
  // do not allow collapse on re-pressing the button
  const toggleShowDocs = () => setIsShowDocs((s) => !s);

  return (
    <View style={styles.container}>
      <View style={styles.visitInfo}>
        {/* Top segment doctor info and date of consultation */}
        <View style={styles.doctorInfo}>
          <Typography
            variant="P_LG"
            fontWeight="SEMIBOLD"
            color={colors.text.PRIMARY}
          >
            {visit.doctor?.name}
          </Typography>
          <Typography
            variant="L_MD"
            fontWeight="MEDIUM"
            color={colors.text.LABEL}
          >
            {visit.doctor?.designation}
          </Typography>
        </View>
        <View style={styles.dateInfo}>
          <Typography
            variant="P_MD"
            fontWeight="REGULAR"
            align="right"
            color={colors.text.PRIMARY}
          >
            {new Date(visit.visitDate).toLocaleDateString()}
          </Typography>
          <Typography
            variant="L_SM"
            fontWeight="SEMIBOLD"
            color={colors.text.LABEL}
          >
            {safelyFormattedDistanceToNow(visit?.visitDate)}
          </Typography>
        </View>
      </View>
      <LabelValueSegment label="Doctor notes">{doctorNote}</LabelValueSegment>
      {!showNoteOnly && (
        <LabelValueSegment label="Complaints">
          <ComplaintChips complaints={visit?.complaint} />
        </LabelValueSegment>
      )}
      <LabelValueSegment label="Provisional Diagnosis">
        {visit?.diagnosis.join(", ")}
      </LabelValueSegment>

      {!showNoteOnly && (
        <>
          <View style={styles.row}>
            <LabelValueSegment label="Follow up status">
              {visit.followUpStatus || "Unknown"}
            </LabelValueSegment>
            <View>
              <Button
                label="Prescription"
                variant="outline"
                size="medium"
                onPress={async () => {
                  await WebBrowser.openBrowserAsync(visit.prescriptionUrl);
                }}
              />
            </View>
          </View>

          {visit.documents?.length > 0 && (
            <>
              <Button
                label={`${visit.documents?.length} documents attached`}
                variant="text"
                size="medium"
                onPress={toggleShowDocs}
              />
              {isShowDocs && (
                <SummaryCards.CurrentDocuments
                  documents={visit.documents}
                  showHeading={false}
                />
              )}
            </>
          )}
        </>
      )}
    </View>
  );
}

function ComplaintChips({
  complaints,
}: {
  complaints: VisitSummaryData["complaint"];
}): React.ReactNode {
  if (complaints.length === 0) {
    return (
      <Typography
        variant="P_SM"
        fontWeight="REGULAR_ITALIC"
        color={colors.text.PLACEHOLDER}
      >
        No complaints shared
      </Typography>
    );
  }
  return (
    <View style={styles.complaintContainer}>
      {complaints.map((complaint, index) => (
        <StaticChip
          key={index}
          label={complaint.title}
          rightIcon={
            complaint.status !== undefined && complaint.status === "active"
              ? "hourglass-top"
              : "check"
          }
          state={
            complaint.status !== undefined && complaint.status === "active"
              ? "disabled"
              : "success"
          }
        />
      ))}
    </View>
  );
}

function LabelValueSegment({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <View style={{ flex: 1 }}>
      <Typography
        variant="L_MD"
        fontWeight="BOLD"
        color={colors.text.PLACEHOLDER}
      >
        {label}
      </Typography>
      {typeof children === "string" ? (
        <Typography
          variant="P_MD"
          fontWeight="MEDIUM"
          color={colors.text.PRIMARY}
        >
          {children}
        </Typography>
      ) : (
        children
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.XSM,
    gap: spacing.SM,
    alignSelf: "stretch",
  },
  visitInfo: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "stretch",
    justifyContent: "space-between",
  },
  doctorInfo: {
    flex: 1,
  },
  dateInfo: {
    alignItems: "flex-end",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    alignSelf: "stretch",
  },
  complaintContainer: {
    gap: spacing.XXSM,
    alignItems: "flex-start",
    alignContent: "flex-start",
    alignSelf: "stretch",
    flexWrap: "wrap",
    flexDirection: "row",
  },
});
