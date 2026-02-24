import { StyleSheet, View } from "react-native";

import { pageStyle } from "shared/styles";
import { spacing } from "design-constants";

import { Vital, Complaint, DiagnosisForm } from "../components";
import { KeyboardAwareScrollView } from "shared/components";

export function Diagnosis() {
  return (
    <View style={pageStyle.container}>
      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollView}
        keyboardShouldPersistTaps="handled"
      >
        <Complaint />
        <DiagnosisForm />
        <Vital />
      </KeyboardAwareScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    paddingTop: spacing.LG,
    gap: spacing.LG,
  },
});
