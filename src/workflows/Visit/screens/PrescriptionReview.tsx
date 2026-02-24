import { StyleSheet, View } from "react-native";
import { useVisit } from "../hooks/VisitProvider";
import {
  DietNotes,
  DoctorNotes,
  ExerciseNotes,
  PathRadioTests,
  PatientNote,
  Referral,
  Medicines,
  Allergies,
  Complaint,
  DiagnosisForm,
  Vital,
  FollowUp,
} from "../components";
import { pageStyle } from "shared/styles";
import {
  Button,
  Checkbox,
  OverlayLoader,
  KeyboardAwareScrollView,
  Typography,
  Toast,
} from "shared/components";
import { colors, spacing } from "design-constants";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import type {
  ConsultationTabsParamList,
  VisitStackScreenProps,
} from "../types";
import { useState } from "react";

export function PrescriptionReview({
  navigation,
}: VisitStackScreenProps<"PrescriptionReview">) {
  const [confirmation, setConfirmation] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { submitPrescription } = useVisit();

  const handleSubmit = () => {
    if (!confirmation) return;
    setSubmitting(true);
    submitPrescription()
      .then(() => {
        setConfirmation(false);
        setSubmitting(false);
        navigation.navigate("Dashboard");
      })
      .catch((e) => {
        // TODO: leverage the error name or code to show a more specific error message
        // especially for network errors
        console.log("e: ", e, "instaceof Error?: ", e instanceof Error);
        if (e instanceof Error) {
          Toast.show({
            type: "error",
            text1: "Failed to send",
            text2: e instanceof Error ? e.message : "Please try again",
          });
        } else {
          Toast.show({
            type: "error",
            text1: "Submission failed",
            text2: "Failed to submit prescription. Please try again.",
          });
          console.log(e.message);
        }
        setSubmitting(false);
      });
  };

  const insets = useSafeAreaInsets();

  function redirectTo(screen: keyof ConsultationTabsParamList) {
    return () => {
      navigation.navigate(
        "ConsultationOverview",
        {
          screen,
        },
        { merge: true, pop: true }
      );
    };
  }

  return (
    <View style={pageStyle.container}>
      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollView,
          { paddingBottom: insets.bottom },
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {/* These are on the diagnosis screen */}
        <Complaint redirectHandler={redirectTo("Diagnosis")} />
        <DiagnosisForm redirectHandler={redirectTo("Diagnosis")} />
        <Vital redirectHandler={redirectTo("Diagnosis")} />
        {/* These are on the medicine screen */}
        <Allergies redirectHandler={redirectTo("Medicine")} />
        <Medicines redirectHandler={redirectTo("Medicine")} />
        {/* These are on the notes screen */}
        <Referral redirectHandler={redirectTo("Note")} />
        <DoctorNotes redirectHandler={redirectTo("Note")} />
        <PatientNote redirectHandler={redirectTo("Note")} />
        {/* These are on the tests screen */}
        <PathRadioTests redirectHandler={redirectTo("Tests")} />
        <ExerciseNotes redirectHandler={redirectTo("Tests")} />
        <DietNotes redirectHandler={redirectTo("Tests")} />
        <FollowUp />
        <View style={styles.checkboxContainer}>
          <View>
            <Checkbox
              defaultChecked={confirmation}
              label="I have reviewed the prescription details"
              onPress={() => {
                setConfirmation((p) => !p);
              }}
            />
          </View>
          <Typography
            variant="L_MD"
            fontWeight="REGULAR_ITALIC"
            color={colors.text.PLACEHOLDER}
          >
            Changes cannot be made after submission
          </Typography>
        </View>
        <Button
          label="Submit Prescription"
          disabled={!confirmation || submitting}
          onPress={handleSubmit}
        />
        <OverlayLoader open={submitting} message="Submitting prescription..." />
      </KeyboardAwareScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    paddingTop: spacing.LG,
    gap: spacing.MD,
  },
  checkboxContainer: {
    alignSelf: "stretch",
    alignItems: "center",
    marginBottom: spacing.MD,
  },
});
