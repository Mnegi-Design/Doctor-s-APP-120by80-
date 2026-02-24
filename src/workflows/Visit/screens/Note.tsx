import { StyleSheet, View } from "react-native";
import { spacing } from "design-constants";
import { DoctorNotes, PatientNote, Referral } from "../components";
import { pageStyle } from "shared/styles";
import { KeyboardAwareScrollView } from "shared/components";

export const Note = () => {
  return (
    <View style={pageStyle.container}>
      <KeyboardAwareScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollView}
        keyboardShouldPersistTaps="handled"
      >
        <Referral />
        <DoctorNotes />
        <PatientNote />
      </KeyboardAwareScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  scrollView: {
    paddingTop: spacing.LG,
    gap: spacing.MD,
  },
});
