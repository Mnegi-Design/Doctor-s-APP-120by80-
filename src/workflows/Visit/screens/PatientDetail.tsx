import { ScrollView, StyleSheet, View } from "react-native";
import React, { useEffect, useState, type ComponentProps } from "react";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { spacing } from "design-constants";
import { Divider, DefaultLoader } from "shared/components";
import { pageStyle } from "shared/styles";

import { EmptyList, PatientCard, SummaryCards } from "../components";
import { useVisit } from "../hooks";

import type {
  VisitStackScreenProps,
  ConsultationTabsScreenProps,
} from "../types";
import { useVideoCall } from "../hooks";

export function PatientDetail({
  navigation,
}:
  | VisitStackScreenProps<"PatientReview">
  | ConsultationTabsScreenProps<"Details">) {
  const insets = useSafeAreaInsets();
  const { data } = useVisit();
  const { canStartCall, isOnCall, startCall, isInitiating } = useVideoCall();
  const [mapped, setMapped] = useState<ReturnType<
    typeof SummaryCards.mapVisitResponseToPatientDetail
  > | null>(null);
  // This is initialized with an empty string because the visit status is
  // only ever used after mapped is set so the check for visitStatus will only
  // start once mapped is set.
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    if (isMounted && data) {
      setLoading(true);
      try {
        setMapped(SummaryCards.mapVisitResponseToPatientDetail(data.visit));
      } catch (err) {
      } finally {
        setLoading(false);
      }
    }
    return () => {
      isMounted = false;
    };
  }, [data]);

  if (loading) {
    return <DefaultLoader />;
  }

  if (!mapped) {
    return <EmptyList message="No data found" />;
  }

  return (
    <View style={pageStyle.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollView,
          { paddingBottom: insets.bottom },
        ]}
      >
        <View style={styles.patientCardContainer}>
          <PatientCard
            patient={mapped.patient}
            videoCallHandler={
              canStartCall && !isOnCall && !isInitiating ? startCall : undefined
            }
          />
        </View>
        {mapped.doctorNote && (
          <>
            <SummaryCards.DoctorNote
              redirectHandler={() => navigation.push("DoctorNotes")}
              note={mapped.doctorNote}
            />
            <Divider size="light" />
          </>
        )}
        {(mapped.activeComplaints || []).length > 0 && (
          <>
            <SummaryCards.ActiveComplaints
              activeComplaints={mapped.activeComplaints}
              resolvedCount={0}
              redirectHandler={() => navigation.push("Complaints")}
            />
            <Divider size="light" />
          </>
        )}
        {Object.keys(mapped.vital).length > 0 && (
          <>
            <SummaryCards.Vital
              vital={
                // This as is being done because the {} object is never going to
                // reach this line due to the condition rendering of this component
                // above.
                mapped.vital as ComponentProps<
                  typeof SummaryCards.Vital
                >["vital"]
              }
              redirectHandler={() => navigation.push("Vital")}
            />
            <Divider size="light" />
          </>
        )}
        {(mapped.medications || []).length > 0 && (
          <>
            <SummaryCards.CurrentMedication medications={mapped.medications} />
            <Divider size="light" />
          </>
        )}
        {/* This is visible by default to allow for viewing old reports */}
        <SummaryCards.CurrentDocuments
          documents={mapped.documents || []}
          redirectHandler={() => navigation.push("Documents")}
        />
        <Divider size="light" />
        {Object.keys(mapped.familyHistory).length > 0 && (
          <>
            <SummaryCards.FamilyHistory familyHistory={mapped.familyHistory} />
            <Divider size="light" />
          </>
        )}
        {Object.keys(mapped.lifestyle).length > 0 && (
          <SummaryCards.Lifestyle
            alcoholData={mapped.lifestyle.alcoholData}
            tobaccoData={mapped.lifestyle.tobaccoData}
            sleepData={mapped.lifestyle.sleepData}
          />
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  patientCardContainer: {
    paddingVertical: spacing.SM,
  },
  scrollView: {
    gap: spacing.XSM,
  },
});
